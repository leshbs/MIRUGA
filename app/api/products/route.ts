import { context, rpcError } from "@/lib/api/context";
export async function GET(request:Request) { const c=await context(request); if(c.error)return c.error; const r=await c.db.from("products").select("id,name,active").eq("business_id",c.membership.business_id).eq("active",true).order("name"); return r.error?rpcError(r.error):Response.json({data:r.data}); }
