/* eslint-disable @typescript-eslint/no-require-imports */
require('@next/env').loadEnvConfig(process.cwd());
const {NEXT_PUBLIC_SUPABASE_URL:url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:key, GOOGLE_GENERATIVE_AI_API_KEY:aiKey, GEMINI_MODEL:model='gemini-3.5-flash-lite'} = process.env;
(async () => {
  let failed = false;
  if (!url || !key) { console.log('Supabase: konfigurasi belum lengkap'); failed = true; }
  else try {
    const response = await fetch(new URL('/auth/v1/health', url), { headers: { apikey: key }, signal: AbortSignal.timeout(15000) });
    console.log(`Supabase Auth: HTTP ${response.status}${response.ok ? ' (terhubung)' : ' (periksa konfigurasi)'}`); if (!response.ok) failed = true;
    const db = await fetch(new URL('/rest/v1/businesses?select=id&limit=1', url), { headers: { apikey:key, Authorization:`Bearer ${key}` }, signal:AbortSignal.timeout(15000) });
    if (db.ok) { const rows = await db.json(); if (!Array.isArray(rows) || rows.length) { console.log('Database: akses anonim menghasilkan data; periksa RLS segera'); failed = true; } else console.log('Database: permintaan anonim tidak mengungkap baris'); }
    else console.log(`Database: HTTP ${db.status}; akses anonim mungkin ditolak atau migrasi belum ada`);
  } catch { console.log('Supabase: koneksi gagal atau timeout'); failed = true; }
  if (!aiKey) { console.log('Gemini: API key belum tersedia'); failed = true; }
  else try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':aiKey}, signal:AbortSignal.timeout(30000), body:JSON.stringify({contents:[{role:'user',parts:[{text:'Panggil tool check_demo dengan quantity 3.'}]}],tools:[{functionDeclarations:[{name:'check_demo',description:'Memeriksa angka demo sintetis',parameters:{type:'OBJECT',properties:{quantity:{type:'INTEGER'}},required:['quantity']}}]}],toolConfig:{functionCallingConfig:{mode:'ANY'}}}) });
    if (!response.ok) { console.log(`Gemini: HTTP ${response.status}; periksa akses model, kuota, dan kunci`); failed = true; }
    else { const body = await response.json(); const calls = body.candidates?.flatMap(c => c.content?.parts || []).filter(p => p.functionCall?.name === 'check_demo') || []; if (calls.length) console.log('Gemini: terhubung dan meminta function call sintetis'); else { console.log('Gemini: function call tidak muncul'); failed=true; } }
  } catch { console.log('Gemini: koneksi gagal atau timeout'); failed = true; }
  process.exitCode = failed ? 1 : 0;
})();
