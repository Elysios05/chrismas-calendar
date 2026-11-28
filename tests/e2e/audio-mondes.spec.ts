// Bug du 28 nov : en passant vite d'un monde à l'autre, la musique se figeait puis s'arrêtait
// jusqu'à ce qu'on coupe et rallume le son. Changements de monde en rafale (A→B→A→B… en moins
// d'une seconde), puis on vérifie que la musique joue encore : contexte actif, horloge vivante,
// morceau du dernier monde à plein volume, signal audible en sortie.
import { expect, test } from "@playwright/test";
import { createServer, type ViteDevServer } from "vite";

let server: ViteDevServer;
let base = "";

test.beforeAll(async () => {
  server = await createServer({ root: process.cwd().replace(/\/tests$/, ""), server: { port: 0, strictPort: false }, logLevel: "error" });
  await server.listen();
  const addr = server.httpServer!.address();
  base = `http://localhost:${typeof addr === "object" && addr ? addr.port : 0}`;
});

test.afterAll(async () => {
  await server?.close();
});

type Etat = { ctx: string; tickAgoMs: number; key: string | null; gain: number; fading: number; errors: number; rms: number; audioTime: number; wallTime: number };
type Audio = { interrupt: () => Promise<void>; state: () => Etat | null; stressWorlds: (seq: string[], every: number, wait: number) => Promise<{ before: (Etat | null)[]; samples: (Etat | null)[] }> };

const RAFALES: [string, string[], number][] = [
  ["aller-retour A→B→A→B en 0,8 s", ["montagnes", "saint-nicolas", "montagnes", "saint-nicolas", "montagnes", "saint-nicolas"], 130],
  ["traversée de tous les mondes", ["lac", "marche", "grotte", "pole-nord", "grotte", "marche", "lac", "saint-nicolas"], 90],
  ["va-et-vient très rapide", ["grotte", "lac", "grotte", "lac", "grotte", "lac", "grotte", "lac", "grotte", "lac"], 40],
];

test("audio : la musique joue encore après des changements de monde en rafale", async ({ page }, info) => {
  test.skip(info.project.name !== "ordinateur", "test audio pur : un seul projet suffit");
  test.setTimeout(120_000);
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.goto(`${base}/audio-demo.html`);
  await page.waitForFunction(() => "__audio" in window, null, { timeout: 60_000 });
  await page.mouse.click(5, 5); // geste : déverrouille l'audio
  for (const [nom, seq, every] of RAFALES) {
    const { before, samples: etats } = await page.evaluate(
      ([s, e]) => (window as unknown as { __audio: Audio }).__audio.stressWorlds(s as string[], e as number, 4000),
      [seq, every] as const,
    );
    const rate = (x: (Etat | null)[]) => (x[x.length - 1]!.audioTime - x[0]!.audioTime) / (x[x.length - 1]!.wallTime - x[0]!.wallTime);
    const fin = etats[etats.length - 1]!;
    // le moteur audio doit suivre le temps réel (sinon : surcharge, la musique bégaie puis se fige)
    expect(rate(etats), `${nom} : rendu audio en temps réel`).toBeGreaterThan(0.9 * rate(before));
    expect(fin, nom).not.toBeNull();
    expect(fin.ctx, `${nom} : contexte audio`).toBe("running");
    expect(fin.tickAgoMs, `${nom} : horloge de programmation vivante`).toBeLessThan(500);
    expect(fin.key, `${nom} : morceau du dernier monde`).toBe(`${seq[seq.length - 1]}:jour`);
    expect(fin.gain, `${nom} : morceau à plein volume`).toBeGreaterThan(0.99);
    expect(Math.max(...etats.slice(-6).map((x) => x!.rms)), `${nom} : signal audible`).toBeGreaterThan(0.003);
    expect(fin.fading, `${nom} : anciens morceaux libérés`).toBeLessThanOrEqual(3);
  }
  // filet de sécurité : contexte suspendu dans notre dos (iOS, surcharge) → relancé tout seul
  await page.evaluate(() => (window as unknown as { __audio: Audio }).__audio.interrupt());
  await page.waitForTimeout(2500);
  const apres = await page.evaluate(() => (window as unknown as { __audio: Audio }).__audio.state());
  expect(apres!.ctx, "contexte relancé tout seul").toBe("running");
  expect(apres!.tickAgoMs, "horloge relancée").toBeLessThan(500);
  expect(erreurs).toEqual([]);
});
