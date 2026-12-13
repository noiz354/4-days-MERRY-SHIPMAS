// SOURCE: written new — pola SAJA (urutan) dari adopt/vespaiach-tracklite/src/app/api/_route.ts
// (tanpa LICENSE; tidak menyalin baris). Urutan: auth -> params -> ownership -> body(<=2MB) -> zod -> assertAdult -> handler.
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { assertAdult, assertOwnership, optionalAuth, requireAuth, type AuthContext } from "@/lib/server/auth";
import { ApiError, errorBody, errors } from "@/lib/server/errors";

const MAX_BODY = 2 * 1024 * 1024;

export function json(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

async function readJsonBody(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY) throw errors.payloadTooLarge();
  const text = await request.text();
  if (!text) return {};
  if (new TextEncoder().encode(text).length > MAX_BODY) throw errors.payloadTooLarge();
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw errors.validation("body must be a JSON object");
    }
    return parsed;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw errors.validation("invalid JSON body");
  }
}

export type RouteContext<B = unknown> = {
  request: Request;
  auth: AuthContext | null;
  tripId: string | null;
  body: B;
  params: Record<string, string>;
};

type RouteOptions<B> = {
  auth?: "required" | "optional" | "none";
  adult?: boolean;
  ownership?: boolean;
  bodySchema?: ZodType<B>;
  handler: (ctx: RouteContext<B>) => Promise<NextResponse> | NextResponse;
};

export function apiRoute<B>(options: RouteOptions<B>) {
  return async (
    request: Request,
    routeCtx: { params: Promise<Record<string, string>> },
  ): Promise<NextResponse> => {
    try {
      const params = routeCtx?.params ? await routeCtx.params : {};
      const tripId = params.tripId ?? null;
      const mode = options.auth ?? "required";
      const auth = mode === "none" ? null : mode === "optional"
        ? await optionalAuth(request)
        : await requireAuth(request);
      if (auth && tripId && options.ownership) assertOwnership(auth, tripId);
      let body: unknown = {};
      if (request.method !== "GET" && request.method !== "DELETE") {
        body = await readJsonBody(request);
      }
      let parsed = body as B;
      if (options.bodySchema) {
        const result = options.bodySchema.safeParse(body);
        if (!result.success) {
          throw errors.validation(result.error.issues.map((i) => i.message).join("; ") || "VALIDATION");
        }
        parsed = result.data;
      }
      if (options.adult) {
        if (!auth) throw errors.noToken();
        assertAdult(auth);
      }
      return await options.handler({ request, auth, tripId, body: parsed, params });
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json(errorBody(err), { status: err.status });
      }
      console.error("[api] internal error", err);
      return NextResponse.json(
        errorBody(new ApiError(500, "INTERNAL", "Internal server error.")),
        { status: 500 },
      );
    }
  };
}
