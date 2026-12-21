import { Chess, type Color } from "chess.js";

export interface FriendGame {
  moves: string[];
  joined: boolean;
  resigned?: Color;
  rematch?: Color;
  version: number;
}

export const newGame = (joined: boolean): FriendGame => ({ moves: [], joined, version: 0 });

export function replay(moves: string[]) {
  const game = new Chess();
  for (const move of moves) game.move(move);
  return game;
}

/** Both local play and the server apply the same rules, including history-dependent draws. */
export function playTurn(state: FriendGame, color: Color, action: string, move?: string): FriendGame | null {
  if (!state.joined) return null;
  const game = replay(state.moves);
  const next = { ...state, version: state.version + 1 };
  if (state.resigned || game.isGameOver()) {
    if (action !== "rematch" || state.rematch === color) return null;
    return state.rematch ? { ...newGame(true), version: next.version } : { ...next, rematch: color };
  }
  if (action === "resign") return { ...next, resigned: color };
  if (action !== "move" || game.turn() !== color || typeof move !== "string" || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)) return null;
  try {
    const played = game.move({ from: move.slice(0,2), to: move.slice(2,4), promotion: move[4] });
    if (played.lan !== move) return null;
    return { ...next, moves: [...state.moves, played.lan] };
  } catch { return null; }
}
