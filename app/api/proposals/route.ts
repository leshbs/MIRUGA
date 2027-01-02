import { context, rpcError } from "@/lib/api/context";
export async function GET(request: Request) { const c=await context(request,true); if(c.error)return c.error; const r=await c.db.from("proposals").select("*").eq("business_id",c.membership.business_id).order("created_at",{ascending:false}).limit(100); return r.error?rpcError(r.error):Response.json({data:r.data}); }
