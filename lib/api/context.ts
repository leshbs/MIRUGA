import { createClient } from "@/lib/supabase/server";

export async function context(request: Request, ownerOnly = false, write = false) {
  if (write && request.headers.get("origin") !== new URL(request.url).origin) return { error: Response.json({ error: { code: "INVALID_ORIGIN", message: "Asal permintaan tidak valid." } }, { status: 403 }) };
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) return { error: Response.json({ error: { code: "UNAUTHENTICATED", message: "Silakan masuk." } }, { status: 401 }) };
  const membership = await db.from("memberships").select("business_id,role,partner_id").eq("user_id", user.id).limit(2);
  if (membership.error) return { error: Response.json({ error: { code: "DATABASE_ERROR", message: "Tidak dapat memeriksa keanggotaan." } }, { status: 503 }) };
  if (membership.data?.length !== 1 || (ownerOnly && membership.data[0].role !== "owner")) return { error: Response.json({ error: { code: "FORBIDDEN", message: "Akses tidak tersedia untuk akun ini." } }, { status: 403 }) };
  return { db, membership: membership.data[0] };
}
export function rpcError(error: { code?: string; message?: string }) {
  const status = error.code === "42501" ? 403 : error.code === "P0002" ? 404 : error.code === "22023" || error.code === "22P02" || error.code === "22007" ? 422 : error.code === "23505" || error.code === "23514" || error.code === "23503" ? 409 : 503;
  return Response.json({ error: { code: status === 503 ? "DATABASE_ERROR" : (error.message || "INVALID_REQUEST"), message: status === 503 ? "Operasi database gagal." : (error.message || "Permintaan tidak valid.") } }, { status });
}
export async function body(request: Request) { try { const value: unknown = await request.json(); return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null; } catch { return null; } }
export const key = (request: Request) => request.headers.get("Idempotency-Key");
