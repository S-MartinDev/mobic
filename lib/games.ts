/** The games list is data (content/games.json). Adding a game = a record there + a component + one entry in GAME_VIEWS in the page. */
import gamesJson from "@/content/games.json";
import type { Subject } from "@/types/mobic";

export interface GameInfo {
  id: string;
  title: string;
  blurb: string;
  minutes: string;
  mode: string;
  /** "all" or the subject ids it has content for. */
  subjects: "all" | Subject[];
  /** "soon" games are listed but not playable. */
  status: "available" | "soon";
}

export const GAMES = gamesJson as unknown as GameInfo[];
export const gameSupports = (g: GameInfo, subject: Subject) => g.subjects === "all" || g.subjects.includes(subject);
