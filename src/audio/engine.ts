/**
 * Moteur audio du calendrier : implémente SoundApi avec Tone.js.
 *
 * - Tone.js est chargé paresseusement (import dynamique, morceau séparé).
 * - Le son démarre au premier geste de l'utilisateur (contrainte des navigateurs).
 *   L'AudioContext est créé et réveillé *pendant* le geste (synchrone, exigé par iOS),
 *   puis confié à Tone une fois celui-ci chargé.
 * - Fondus enchaînés entre ambiances ; chaque ambiance a sa propre horloge.
 * - Le contexte est mis en pause quand l'onglet est caché ou le son coupé (batterie).
 */
import type * as ToneNS from "tone";
import type { SoundApi, ZoneId } from "../core/contracts";
import { AmbienceRunner } from "./ambience";
import { GAMES } from "./pieces/games";
import { JINGLES } from "./pieces/jingles";
import { WORLDS } from "./pieces/worlds";
import { PieceRunner, runnerErrors } from "./runner";
import { SfxBank, type SfxName } from "./sfx";
import type { Tone } from "./types";

/** Musiques de jeu : calm, action, victory + duel (jeux en direct compétitifs) et cosy (créations à deux) */
export type GameMood = "calm" | "action" | "victory" | "duel" | "cosy";

/** Durée des fondus (s) */
const FADE_ZONE = 2.5;
const FADE_GAME = 1.2;
/** Avance de programmation des notes (s) */
const LOOKAHEAD = 0.3;
const TICK = 0.05;

type Live = { key: string; runner: PieceRunner; timer?: number };
/** Fondu calé sur la prochaine mesure si elle arrive dans ce délai (s), sinon sur le prochain temps */
const BAR_WAIT = 0.75;
/** Queue de réverbération gardée après un fondu de sortie avant libération (s) */
const MAX_TAIL = 3;

export class SoundEngine implements SoundApi {
  private T: Tone | null = null;
  private raw: AudioContext | null = null;
  private starting: Promise<void> | null = null;
  private enabled = true;
  private volume = 1;
  /** Volumes par défaut voulus par Alexandre : musique 50 %, effets 60 % */
  private musicVolume = 0.5;
  private sfxVolume = 0.6;
  private storm = false;
  private windAmount = 0.5;
  private zone: ZoneId = "montagnes";
  private night = false;
  private mood: GameMood | null = null;

  private master: ToneNS.Gain | null = null;
  private music: ToneNS.Gain | null = null;
  private sfxBus: ToneNS.Gain | null = null;
  /** Bus « ambiance » : suit le volume des effets, baissé pendant les jeux */
  private ambBus: ToneNS.Gain | null = null;
  private sfx: SfxBank | null = null;
  private amb: AmbienceRunner | null = null;
  private ambFading: { runner: AmbienceRunner; timer: number }[] = [];
  private tickId = -1;
  private current: Live | null = null;
  private fading: Live[] = [];
  private suspendTimer = 0;
  private probe: AnalyserNode | null = null;
  /** Dernier passage de l'horloge de programmation (performance.now) */
  private lastTick = 0;
  /** Exceptions rattrapées pendant la programmation des notes */
  private errors = 0;

  constructor(opts: { autoUnlock?: boolean } = {}) {
    if (typeof window === "undefined") return;
    if (opts.autoUnlock !== false) {
      const onGesture = () => {
        if (!this.enabled) return; // on attendra setEnabled(true), lui-même appelé depuis un geste
        this.unlock();
        for (const ev of GESTURES) window.removeEventListener(ev, onGesture, true);
      };
      for (const ev of GESTURES) window.addEventListener(ev, onGesture, true);
    }
    document.addEventListener("visibilitychange", () => this.syncSuspend());
  }

  /* ------------------------------ SoundApi ------------------------------ */

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (on && !this.raw) this.unlock();
    this.applyVolume();
    this.syncSuspend();
  }

  setZone(zone: ZoneId, night: boolean): void {
    this.zone = zone;
    this.night = night;
    this.apply();
  }

  setGameMusic(mood: GameMood | null): void {
    this.mood = mood;
    this.apply();
  }

  /** Joue un effet (ceux du contrat, plus ceux de `ExtraSfx`) */
  play(sfx: SfxName): void {
    if (!this.enabled || !this.T || !this.sfx || this.raw?.state !== "running") return;
    try {
      this.sfx.play(sfx, this.T.immediate() + 0.01);
    } catch {
      // jamais d'exception vers l'appelant
    }
  }

  /* ------------------------------ En plus ------------------------------- */

  /** Volume général 0..1 */
  setVolume(v: number): void {
    this.volume = clamp01(v);
    this.applyVolume();
  }

  /**
   * Jingle d'arrivée dans un monde (2 à 3 s, motif de l'air du monde).
   * Joué sur le bus des effets ; la musique s'efface le temps du jingle.
   */
  playJingle(zone: ZoneId): void {
    const T = this.T;
    if (!this.enabled || !T || !this.sfxBus || !this.music || this.raw?.state !== "running") return;
    try {
      const at = T.immediate() + 0.03;
      const def = JINGLES[zone];
      const runner = new PieceRunner(T, def, false, this.sfxBus);
      runner.start(at, 0);
      const len = (def.beats * 60) / def.bpm;
      runner.pump(at + len, at - 0.01);
      // la musique se pousse puis revient
      const g = this.music.gain;
      g.cancelScheduledValues(at);
      g.setValueAtTime(g.getValueAtTime(at), at);
      g.linearRampToValueAtTime(this.musicVolume * 0.3, at + 0.2);
      g.setValueAtTime(this.musicVolume * 0.3, at + len - 1.2);
      g.linearRampToValueAtTime(this.musicVolume, at + len + 0.8);
      window.setTimeout(() => runner.dispose(), (len + def.reverb.decay + 1) * 1000);
    } catch {
      // jamais d'exception vers l'appelant
    }
  }

  /** Volume de la musique 0..1 (défaut 0,5) */
  setMusicVolume(v: number): void {
    this.musicVolume = clamp01(v);
    this.applyVolume();
  }

  /** Volume des effets et des bruitages d'ambiance 0..1 (défaut 0,6) */
  setSfxVolume(v: number): void {
    this.sfxVolume = clamp01(v);
    this.applyVolume();
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  /** Météo : tempête de neige (jour 10) = vent fort dans l'ambiance */
  setWeather(storm: boolean): void {
    this.storm = storm;
    if (this.T && this.amb) this.amb.setStorm(storm, this.T.immediate());
  }

  /** Intensité du vent 0..1 (montagnes : 1 en approchant du col ; pôle Nord) */
  setWind(x: number): void {
    this.windAmount = clamp01(x);
    if (this.T && this.amb) this.amb.setWind(this.windAmount, this.T.immediate());
  }

  getVolume(): number {
    return this.volume;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Réveille l'audio. À appeler depuis un geste (clic, toucher) ;
   * fait automatiquement au premier geste si autoUnlock.
   */
  unlock(): Promise<void> {
    if (this.starting) return this.starting;
    // 1. Synchrone, dans le geste : contexte audio + son muet (iOS)
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const raw = new Ctor({ latencyHint: "balanced" });
    this.raw = raw;
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback"; // ignore le bouton silencieux d'iOS
    void raw.resume();
    const silent = raw.createBufferSource();
    silent.buffer = raw.createBuffer(1, 1, raw.sampleRate);
    silent.connect(raw.destination);
    silent.start();
    // 2. Asynchrone : chargement de Tone et construction du graphe
    this.starting = import("tone").then((T) => {
      T.setContext(new T.Context({ context: raw, lookAhead: 0.05 }));
      this.T = T;
      const limiter = new T.Limiter(-1.5).toDestination();
      this.master = new T.Gain(0).connect(limiter);
      this.music = new T.Gain(1).connect(this.master);
      this.sfxBus = new T.Gain(1).connect(this.master);
      this.ambBus = new T.Gain(1).connect(this.sfxBus);
      this.sfx = new SfxBank(T, this.sfxBus);
      this.tickId = T.getContext().setInterval(() => this.tick(), TICK);
      this.applyVolume();
      this.apply();
      this.syncSuspend();
      // filet de sécurité : si la musique devrait jouer mais que tout est à l'arrêt, on relance
      window.setInterval(() => this.watchdog(), 1000);
      raw.addEventListener("statechange", () => window.setTimeout(() => this.watchdog(), 50));
      for (const ev of GESTURES) window.addEventListener(ev, () => this.watchdog(), true);
    });
    return this.starting;
  }

  /**
   * État interne pour les tests automatiques : contexte, horloge, morceau courant,
   * niveau de sortie (RMS mesuré sur ~40 ms à la sortie du limiteur).
   */
  debugState() {
    const T = this.T;
    if (!T || !this.master || !this.raw) return null;
    if (!this.probe) {
      this.probe = this.raw.createAnalyser();
      this.probe.fftSize = 2048;
      this.master.connect(this.probe);
    }
    const buf = new Float32Array(this.probe.fftSize);
    this.probe.getFloatTimeDomainData(buf);
    let sum = 0;
    for (const x of buf) sum += x * x;
    const now = T.immediate();
    return {
      ctx: this.raw.state,
      tickAgoMs: Math.round(performance.now() - this.lastTick),
      key: this.current?.key ?? null,
      gain: this.current ? this.current.runner.fade.gain.getValueAtTime(now) : 0,
      fading: this.fading.length,
      errors: this.errors + runnerErrors.count,
      rms: Math.sqrt(sum / buf.length),
      audioTime: this.raw.currentTime,
      wallTime: performance.now() / 1000,
    };
  }

  /** Pour les tests : simule une interruption du système (contexte suspendu dans notre dos) */
  debugInterrupt(): Promise<void> {
    return this.raw?.suspend() ?? Promise.resolve();
  }

  /* ------------------------------ Interne ------------------------------- */

  private desiredKey(): string {
    return this.mood ? `jeu:${this.mood}` : `${this.zone}:${this.night ? "nuit" : "jour"}`;
  }

  private apply() {
    this.applyAmbience();
    this.applyGameDuck();
    const T = this.T;
    if (!T || !this.music) return;
    const key = this.desiredKey();
    if (this.current?.key === key) return;
    const fade = this.mood || this.current?.key.startsWith("jeu:") ? FADE_GAME : FADE_ZONE;
    const now = T.immediate() + 0.05;
    const old = this.current;

    // Retour vers un morceau encore en train de s'éteindre (aller-retour rapide) :
    // on inverse simplement son fondu, sans rien reconstruire ni couper.
    const back = this.fading.find((f) => f.key === key);
    let next: Live;
    let at = now;
    if (back) {
      window.clearTimeout(back.timer);
      this.fading = this.fading.filter((f) => f !== back);
      back.runner.fadeTo(1, at, fade);
      next = back;
    } else {
      const def = this.mood ? GAMES[this.mood] : WORLDS[this.zone];
      const night = this.mood ? false : this.night;
      // fondu calé sur la mesure (ou le temps) du morceau qu'on quitte
      if (old && old.runner.target === 1) at = old.runner.nextBoundary(now, BAR_WAIT);
      const runner = new PieceRunner(T, def, night, this.music);
      runner.start(at, old ? fade : 1.5);
      next = { key, runner };
    }
    if (old) this.retire(old, at, fade);
    this.current = next;
    this.limitFading(now);
    this.tick();
  }

  /** Fait sortir un morceau en fondu, puis le libère après sa queue de réverbération */
  private retire(live: Live, at: number, fade: number) {
    const T = this.T!;
    live.runner.fadeTo(0, at, fade);
    this.fading.push(live);
    window.clearTimeout(live.timer);
    const tail = live.runner.fadeEnd - T.immediate() + Math.min(MAX_TAIL, live.runner.def.reverb.decay) + 0.3;
    live.timer = window.setTimeout(() => this.drop(live), Math.max(0, tail) * 1000);
  }

  private drop(live: Live) {
    window.clearTimeout(live.timer);
    live.runner.dispose();
    this.fading = this.fading.filter((f) => f !== live);
  }

  /**
   * Au plus un morceau en train de s'éteindre en plus du morceau courant :
   * en défilant vite entre les mondes, on empilait des dizaines de réverbérations
   * et d'instruments (cause du bug « la musique se fige puis s'arrête »).
   * Le plus discret part en 0,2 s.
   */
  private limitFading(now: number) {
    while (this.fading.length > 1) {
      const quiet = this.fading.reduce((a, b) => (a.runner.fade.gain.getValueAtTime(now) <= b.runner.fade.gain.getValueAtTime(now) ? a : b));
      this.fading = this.fading.filter((f) => f !== quiet);
      quiet.runner.fadeTo(0, now, 0.2 / Math.max(0.05, quiet.runner.fade.gain.getValueAtTime(now)));
      window.clearTimeout(quiet.timer);
      quiet.timer = window.setTimeout(() => quiet.runner.dispose(), 600);
    }
  }

  /** Bruitages du monde : fondu enchaîné quand on change de monde ou de jour/nuit */
  private applyAmbience() {
    const T = this.T;
    if (!T || !this.ambBus) return;
    if (this.amb && this.amb.zone === this.zone && this.amb.night === this.night) return;
    const at = T.immediate() + 0.05;
    const old = this.amb;
    const back = this.ambFading.find((a) => a.runner.zone === this.zone && a.runner.night === this.night);
    if (back) {
      // aller-retour rapide : on inverse le fondu en cours
      window.clearTimeout(back.timer);
      this.ambFading = this.ambFading.filter((a) => a !== back);
      back.runner.fadeTo(1, at, FADE_ZONE);
      this.amb = back.runner;
    } else {
      this.amb = new AmbienceRunner(T, this.zone, this.night, this.ambBus, { storm: this.storm, wind: this.windAmount });
      this.amb.start(at, FADE_ZONE);
    }
    if (old) {
      old.fadeOut(at, FADE_ZONE);
      const tail = (old.fadeEnd - at + 2.5) * 1000;
      const entry = { runner: old, timer: 0 };
      entry.timer = window.setTimeout(() => {
        old.dispose();
        this.ambFading = this.ambFading.filter((a) => a !== entry);
      }, tail);
      this.ambFading.push(entry);
    }
    // au plus une ambiance en train de s'éteindre : la plus discrète part en 0,2 s
    while (this.ambFading.length > 1) {
      const g = (a: { runner: AmbienceRunner }) => a.runner.fade.gain.getValueAtTime(at);
      const quiet = this.ambFading.reduce((a, b) => (g(a) <= g(b) ? a : b));
      this.ambFading = this.ambFading.filter((a) => a !== quiet);
      window.clearTimeout(quiet.timer);
      quiet.runner.fadeTo(0, at, 0.2 / Math.max(0.05, g(quiet)));
      window.setTimeout(() => quiet.runner.dispose(), 600);
    }
  }

  /** Pendant un jeu, l'ambiance s'efface à moitié pour laisser la place */
  private applyGameDuck() {
    const T = this.T;
    if (!T || !this.ambBus) return;
    const g = this.ambBus.gain;
    const now = T.immediate();
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.getValueAtTime(now), now);
    g.linearRampToValueAtTime(this.mood ? 0.5 : 1, now + 1);
  }

  private tick() {
    const T = this.T;
    if (!T) return;
    this.lastTick = performance.now();
    const now = T.immediate();
    const h = now + LOOKAHEAD;
    // une exception ne doit jamais remonter : elle arrêterait l'horloge de Tone pour de bon
    const safe = (fn: () => void) => {
      try {
        fn();
      } catch {
        this.errors++;
      }
    };
    if (this.current) safe(() => this.current!.runner.pump(h, now));
    // les morceaux qui s'éteignent jouent pendant leur fondu, puis seule leur réverbération s'efface
    for (const f of this.fading) if (now < f.runner.fadeEnd) safe(() => f.runner.pump(h, now));
    if (this.amb) safe(() => this.amb!.pump(h, now));
    for (const a of this.ambFading) if (now < a.runner.fadeEnd) safe(() => a.runner.pump(h, now));
  }

  /**
   * Filet de sécurité (chaque seconde, à chaque geste et à chaque changement d'état du contexte) :
   * si la musique devrait jouer mais que le contexte est suspendu/interrompu (iOS, surcharge),
   * que l'horloge de programmation s'est arrêtée ou que le morceau courant est resté éteint,
   * on relance tout seul — plus besoin de couper puis rallumer le son.
   */
  private watchdog() {
    const T = this.T;
    const raw = this.raw;
    if (!T || !raw) return;
    if (!this.enabled || document.visibilityState !== "visible") return;
    if (raw.state !== "running") raw.resume().catch(() => {});
    if (performance.now() - this.lastTick > 1000) {
      const ctx = T.getContext();
      ctx.clearInterval(this.tickId);
      this.tickId = ctx.setInterval(() => this.tick(), TICK);
      this.tick();
    }
    const cur = this.current?.runner;
    const now = T.immediate();
    if (cur && (cur.target !== 1 || (now > cur.fadeEnd + 0.5 && cur.fade.gain.getValueAtTime(now) < 0.9))) cur.fadeTo(1, now + 0.05, 1);
  }

  private applyVolume() {
    const T = this.T;
    if (!T || !this.master) return;
    const now = T.immediate();
    const ramp = (p: ToneNS.Param<"gain">, v: number) => {
      p.cancelScheduledValues(now);
      p.setValueAtTime(p.getValueAtTime(now), now);
      p.linearRampToValueAtTime(v, now + 0.3);
    };
    ramp(this.master.gain, this.enabled ? this.volume * this.volume : 0); // courbe perçue plus naturelle
    if (this.music) ramp(this.music.gain, this.musicVolume);
    if (this.sfxBus) ramp(this.sfxBus.gain, this.sfxVolume);
  }

  /** Met le contexte en pause si coupé ou onglet caché (économise la batterie) */
  private syncSuspend() {
    const raw = this.raw;
    if (!raw || !this.T) return;
    window.clearTimeout(this.suspendTimer);
    const wantRun = this.enabled && document.visibilityState === "visible";
    if (wantRun) void raw.resume();
    else this.suspendTimer = window.setTimeout(() => void raw.suspend(), this.enabled ? 0 : 400);
  }
}

const GESTURES = ["pointerdown", "keydown", "touchend"] as const;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Instance unique pour toute l'application */
export const sound = new SoundEngine();
