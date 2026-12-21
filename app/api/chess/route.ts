import { randomUUID } from "node:crypto";
import { gameDB, gameReply, gameRequest, identity } from "@/lib/gameServer";
import { type FriendGame, newGame, playTurn } from "@/lib/friendChess";
import { makeLimiter, clientIp } from "@/lib/serverGuard";

const createLimit = makeLimiter(12, 120);
const writeLimit = makeLimiter(90, 5000);
const lifetime = 24 * 3600 * 1000;

export async function POST(req: Request) {
  if (!gameRequest(req)) return gameReply({}, 403);
  if (Number(req.headers.get("content-length")) > 1024) return gameReply({}, 413);
  const { key, room, action, move, version } = await req.json().catch(() => null) ?? {};
  const player = identity(key);
  if (!player || (action !== "create" && !identity(room))) return gameReply({}, 400);
  if (action !== "read" && action !== "inspect" && (action === "create" ? createLimit : writeLimit)(clientIp(req))) return gameReply({}, 429);
  const now = Date.now();
  try {
    const db = await gameDB();
    if (action === "create") {
      const id = randomUUID();
      const state = newGame(false);
      await db.batch([
        { sql: "DELETE FROM chess WHERE expires <= ?", args: [now] },
        { sql: "INSERT INTO chess VALUES (?,?,NULL,?,0,?)", args: [id,player,JSON.stringify(state),now+lifetime] },
      ], "write");
      return gameReply({ room: id, color: "w", state });
    }
    const row = (await db.execute({
      sql: "SELECT * FROM chess WHERE id=? AND expires>?", args: [room,now],
    })).rows[0];
    if (!row) return gameReply({}, 404);
    const state: FriendGame = JSON.parse(String(row.state));
    const color = row.white === player ? "w" : row.black === player ? "b" : null;
    if (action === "join" && !row.black && !color) {
      const next = { ...state, joined: true, version: state.version + 1 };
      const result = await db.execute({
        sql: "UPDATE chess SET black=?,state=?,version=version+1 WHERE id=? AND black IS NULL",
        args: [player,JSON.stringify(next),room],
      });
      return result.rowsAffected ? gameReply({ room, color: "b", state: next }) : gameReply({}, 409);
    }
    if (action === "inspect" && !color && !row.black) return gameReply({ open:true });
    if (!color) return gameReply({}, 403);
    if (action === "read" || action === "inspect" || action === "join") return gameReply({ room, color, state });
    if (version !== state.version) return gameReply({}, 409);
    const next = playTurn(state, color, action, move);
    if (!next) return gameReply({}, 400);
    const result = await db.execute({
      sql: "UPDATE chess SET state=?,version=version+1,expires=? WHERE id=? AND version=?",
      args: [JSON.stringify(next),now+lifetime,room,version],
    });
    return result.rowsAffected ? gameReply({ room, color, state: next }) : gameReply({}, 409);
  } catch {
    return gameReply({}, 503);
  }
}
