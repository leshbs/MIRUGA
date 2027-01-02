import { context, rpcError } from "@/lib/api/context";

const recent = new Map<string, number>(); // Demo only; replace with a shared limiter before deployment.
export async function POST(request: Request) {
  const c=await context(request,true,true); if(c.error)return c.error;
  const business=c.membership.business_id;
  const apiKey=process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if(!apiKey)return Response.json({error:{code:"NOT_CONFIGURED",message:"Kunci Gemini belum dikonfigurasi."}},{status:503});
  const now=Date.now(); for(const [id,time] of recent)if(now-time>60_000)recent.delete(id);
  if(now-(recent.get(business)??0)<60_000)return Response.json({error:{code:"RATE_LIMIT",message:"Tunggu satu menit sebelum menjalankan agen lagi."}},{status:429});
  recent.set(business,now);
  const started=await c.db.rpc("agent_start",{p_business:business});
  if(started.error)return rpcError(started.error);
  const runId=started.data as string;
  let status: "completed" | "partial" | "failed" = "failed";
  const summary: { results: unknown[]; errors: string[]; truncated?: boolean }={results:[],errors:[]};
  try {
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},signal:AbortSignal.timeout(30000),body:JSON.stringify({contents:[{role:"user",parts:[{text:"Periksa kondisi mitra dan siapkan draf restock hanya berdasarkan perhitungan backend. Panggil tool periksa_titipan."}]}],tools:[{functionDeclarations:[{name:"periksa_titipan",description:"Periksa laporan, stok dan kebijakan lalu simpan draf yang layak; tidak mengubah stok.",parameters:{type:"OBJECT",properties:{}}}]}],toolConfig:{functionCallingConfig:{mode:"ANY",allowedFunctionNames:["periksa_titipan"]}}})});
    if(!response.ok)throw new Error(response.status===429?"Kuota Gemini tercapai.":"Gemini tidak tersedia.");
    const output=await response.json();
    const calls=output.candidates?.[0]?.content?.parts?.filter((part:{functionCall?:unknown})=>part.functionCall)??[];
    const args=calls[0]?.functionCall?.args;
    if(calls.length!==1 || calls[0].functionCall.name!=="periksa_titipan" || (args && (typeof args!=="object" || Array.isArray(args) || Object.keys(args).length)))throw new Error("Permintaan tool dari Gemini tidak valid.");
    const balances=await c.db.from("stock_balances").select("partner_id,product_id").eq("business_id",business).not("partner_id","is",null).order("id").limit(101);
    if(balances.error)throw new Error("Tidak dapat membaca saldo mitra.");
    summary.truncated=(balances.data?.length??0)>100;
    for(const b of (balances.data??[]).slice(0,100)) {
      const r=await c.db.rpc("make_restock_draft",{p_business:business,p_partner:b.partner_id,p_product:b.product_id,p_run:runId});
      if (r.error?.code === "23505") {
        const existing = await c.db.from("proposals").select("id,quantity,calculation_snapshot").eq("business_id",business).eq("partner_id",b.partner_id).eq("product_id",b.product_id).eq("status","draft").maybeSingle();
        if (existing.error || !existing.data) summary.errors.push(`Mitra ${b.partner_id}, produk ${b.product_id}: pemeriksaan gagal.`);
        else summary.results.push({partnerId:b.partner_id,productId:b.product_id,status:"existing_draft",id:existing.data.id,quantity:existing.data.quantity,calculation:existing.data.calculation_snapshot});
      } else if (r.error) summary.errors.push(`Mitra ${b.partner_id}, produk ${b.product_id}: pemeriksaan gagal.`);
      else summary.results.push({partnerId:b.partner_id,productId:b.product_id,...r.data});
    }
    status=summary.errors.length || summary.truncated ? "partial" : "completed";
  } catch(error) { summary.errors.push(error instanceof Error ? error.message : "Pemeriksaan gagal."); }
  const finished=await c.db.rpc("agent_finish",{p_run:runId,p_status:status,p_summary:summary});
  if(finished.error)return Response.json({error:{code:"RUN_NOT_FINALIZED",message:"Hasil mungkin tersimpan, tetapi status run gagal dicatat. Periksa riwayat sebelum mencoba ulang.",runId}},{status:503});
  return Response.json({data:{id:runId,status,...summary}},{headers:{"Cache-Control":"no-store"}});
}
export async function GET(request:Request) { const c=await context(request,true);if(c.error)return c.error; const r=await c.db.from("agent_runs").select("id,status,started_at,finished_at,summary").eq("business_id",c.membership.business_id).order("started_at",{ascending:false}).limit(50); return r.error?rpcError(r.error):Response.json({data:r.data}); }
