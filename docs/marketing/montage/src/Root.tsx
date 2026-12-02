// Les compositions TikTok (1080×1920, 30 i/s). Rendu de toutes les vidéos : ../outils/rendre.mjs (npm run rendre).
import { Composition, Folder } from "remotion";
import { Case1, DUREE_CASE1 } from "./videos/Case1";
import { Copine, DUREE_COPINE } from "./videos/Copine";
import { Demain, DUREE_DEMAIN } from "./videos/Demain";
import { DUREE_JEUX, Jeux } from "./videos/Jeux";
import { DUREE_MONDE, Monde } from "./videos/Monde";
import { DUREE_POLE_NORD, PoleNord } from "./videos/PoleNord";
import { DUREE_SURPRISE, Surprise } from "./videos/Surprise";
import { DUREE_TROIS_JEUX, TroisJeux } from "./videos/TroisJeux";
import { DUREE_GAGE, Gage } from "./videos/Gage";
import { DUREE_VIVANT, Vivant } from "./videos/Vivant";

export const RemotionRoot = () => (
  <Folder name="TikTok">
    <Composition id="surprise" component={Surprise} durationInFrames={DUREE_SURPRISE} fps={30} width={1080} height={1920} />
    <Composition id="monde" component={Monde} durationInFrames={DUREE_MONDE} fps={30} width={1080} height={1920} />
    <Composition id="jeux" component={Jeux} durationInFrames={DUREE_JEUX} fps={30} width={1080} height={1920} />
    <Composition id="demain" component={Demain} durationInFrames={DUREE_DEMAIN} fps={30} width={1080} height={1920} />
    <Composition id="copine" component={Copine} durationInFrames={DUREE_COPINE} fps={30} width={1080} height={1920} />
    <Composition id="case1" component={Case1} durationInFrames={DUREE_CASE1} fps={30} width={1080} height={1920} />
    <Composition id="trois-jeux" component={TroisJeux} durationInFrames={DUREE_TROIS_JEUX} fps={30} width={1080} height={1920} />
    <Composition id="pole-nord" component={PoleNord} durationInFrames={DUREE_POLE_NORD} fps={30} width={1080} height={1920} />
    <Composition id="gage" component={Gage} durationInFrames={DUREE_GAGE} fps={30} width={1080} height={1920} />
    <Composition id="vivant" component={Vivant} durationInFrames={DUREE_VIVANT} fps={30} width={1080} height={1920} />
  </Folder>
);
