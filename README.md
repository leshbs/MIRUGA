# MIRUGA

Prototipe frontend untuk pemilik dengan data contoh. Dibangun menggunakan Next.js App Router, React, TypeScript, Tailwind CSS, dan komponen bergaya shadcn/ui.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Untuk memeriksa proyek gunakan `npm run lint` dan `npm run build`.

## Struktur

- `app/login`: halaman masuk demo.
- `app/(dashboard)`: dashboard, laporan mitra, hasil agen, dan persetujuan.
- `components/layout`: kerangka dan navigasi aplikasi.
- `components/ui`: komponen antarmuka dasar.
- `lib`: utilitas, data contoh, dan state persetujuan.

## Batasan demo

Login menerima email dan kata sandi apa saja dan tidak melakukan autentikasi sebenarnya; halaman belum dilindungi. Data dan keputusan persetujuan tidak terhubung ke server dan perubahan keputusan hanya berlaku selama halaman aktif. Jangan gunakan kredensial asli.

