// SOURCE: adapted as-is from adopt/kevinrivm-vocero-crm/src/app/api/events/route.ts:20-75 (MIT)
// cleanup abort/cancel + build sense ring replay; heartbeat 20s per contract.
import { eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { trips } from "@/lib/server/db/schema";
import { assertOwnership, requireAuth } from "@/lib/server/auth";
import { ApiError, errorBody } from "@/lib/server/errors";
import { frame, replayAfter, subscribe } from "@/lib/server/sse-hub";

const HEARTBEAT_MS = 20_000;
const encoder = new TextEncoder();

export async function GET(req: Request, ctx: { params: Promise<Record<string, string>> }) {
  try {
    const params = await ctx.params;
    const tripId = params.tripId as string;
    const auth = await requireAuth(req);
    assertOwnership(auth, tripId);
    const tripRows = await db.select({ id: trips.id }).from(trips).where(eq(trips.id, tripId)).limit(1);
    if (!tripRows[0]) {
      return Response.json(errorBody(new ApiError(404, "TRIP_NOT_FOUND", `Trip ${tripId} tidak ditemukan.`)), { status: 404 });
    }

    let cleanup: (() => void) | null = null;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const send = (chunk: string) => {
          try { controller.enqueue(encoder.encode(chunk)); } catch { cleanup?.(); }
        };
        send("retry: 3000\n\n");
        const url = new URL(req.url);
        const lastRaw = req.headers.get("last-event-id") || url.searchParams.get("lastEventId") || "";
        const last = Number(lastRaw) || 0;
        for (const e of replayAfter(tripId, last)) send(frame(e));
        const unsubscribe = subscribe(tripId, (event) => send(frame(event)));
        const heartbeat = setInterval(() => send(": ping\n\n"), HEARTBEAT_MS);
        cleanup = () => {
          clearInterval(heartbeat);
          unsubscribe();
          try { controller.close(); } catch { /* already closed */ }
        };
        req.signal.addEventListener("abort", () => cleanup?.());
      },
      cancel() { cleanup?.(); },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    if (err instanceof ApiError) {
      return Response.json(errorBody(err), { status: err.status });
    }
    console.error("[events] error", err);
    return Response.json(errorBody(new ApiError(500, "INTERNAL", "Internal server error.")), { status: 500 });
  }
}
