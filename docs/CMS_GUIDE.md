# Panduan CMS — Sveltia

Situs ini memakai **Sveltia CMS**, bukan Pages CMS lagi. Panelnya ada di
`/admin/` dan seluruh isinya adalah file di repo ini — tidak ada database.

| Berkas | Isi |
| --- | --- |
| `public/admin/index.html` | Shell CMS; memuat Sveltia versi terkunci |
| `public/admin/config.yml` | Model konten, koleksi, dan label editor |
| `src/content/**` | Isi sebenarnya: halaman, produk, pengaturan situs |
| `scripts/cms-audit.mjs` | Penjaga agar config tidak ketinggalan dari konten |

---

## 1. Untuk editor

1. Buka `https://khan-aroma.com/admin/` dan masuk dengan akun GitHub yang punya
   akses tulis ke repo `ptrmtb/khan-aroma.com`.
2. Pilih koleksi di sidebar:
   - **Halaman / Pages**: satu entri per halaman, dengan dua bahasa yang
     dipasangkan. Setiap perubahan disimpan sebagai commit.
   - **Produk / Products**: satu entri per SKU, dua bahasa dipasangkan. Nama file
     adalah slug URL, jadi mengganti nama tampilan tidak mengubah URL dan nama
     file harus sama di kedua bahasa.
   - **Pengaturan situs**: merek, kontak, WhatsApp, sosial, marketplace, klien,
     dan navigasi. Berkas ini sengaja tidak memakai i18n karena sebagian besar
     isinya dipakai bersama; hanya label navigasi yang punya versi ID dan EN.
   - **T'RASA (arsip)**: halaman T'RASA tetap hidup tapi sengaja tidak muncul di
     navigasi atau beranda.
3. Setelah **Publish**, Cloudflare membangun ulang situs (1–3 menit).

### Dua bahasa (i18n)

Situs memakai fitur i18n Sveltia: `structure: multiple_folders`, locale
`[id, en]`, default `id`.

- Saat membuka entri, ada **pengalih bahasa** di kanan atas. Mengganti bahasa
  membuka berkas locale itu; teks yang belum diterjemahkan bisa dibuat dengan
  opsi **Add translation**, yang mengisi awalnya dari bahasa default.
- Field bertanda `duplicate` **dipakai bersama** dan tidak perlu diterjemahkan:
  path gambar, fokus foto, ikon, urutan, warna, status, tipe tombol
  (`kind`/`audience`/`href`), dan slug produk. Field teks (`i18n: true`)
  diterjemahkan per bahasa, termasuk alt text.
- Di disk: `src/content/pages/{id,en}/<slug>.yaml` dan
  `src/content/products/{id,en}/<slug>.yaml`. **Slug harus sama di kedua
  bahasa** — itulah yang memasangkan entri. URL publik tetap berbeda
  (`/tentang/` vs `/en/about/`) karena dipetakan di `src/lib/i18n.ts`, bukan
  oleh nama file.
- Menambah bahasa ketiga bukan hanya perubahan CMS: locale harus ditambahkan di
  `i18n.locales`, dibuatkan folder `src/content/{pages,products}/<locale>/`,
  lalu ditambah rute Astro dan pemetaan segmen URL.

### Yang perlu diketahui editor

- **Komentar tidak bertahan.** Menyimpan lewat CMS menulis ulang file YAML dan
  menghapus komentar. Semua panduan editorial karena itu ada di `hint` pada
  config, bukan di komentar file konten.
- **Gambar** masuk ke `src/media/` dan dirujuk sebagai `/media/...`. Astro
  mengoptimasi dan membuat srcset saat build. Unggah foto lanskap untuk banner,
  foto tegak untuk kartu audiens, dan potongan latar transparan untuk kemasan.
- **Teks alternatif wajib diisi** untuk foto yang bermakna. Ini satu-satunya
  bagian aksesibilitas yang tidak bisa diperbaiki otomatis.
- **Tombol WhatsApp** memakai `kind: whatsapp` + `audience` (general/b2b/b2c/
  reseller) supaya nomornya diambil dari Pengaturan situs — jangan menulis
  nomor di isi halaman.
- **Placeholder** yang masih terlihat di situs (MOQ, jadwal sesi, sertifikasi
  halal) memang belum diputuskan. Jangan menggantinya dengan angka karangan.

---

## 2. Setup sekali jalan: login GitHub

Sveltia butuh OAuth client karena tidak ada server milik Sveltia.

1. Deploy Worker autentikasi:
   `https://github.com/sveltia/sveltia-cms-auth` (tombol *Deploy to Cloudflare
   Workers*), beri nama misalnya `khan-aroma-cms-auth`.
2. Buat **GitHub OAuth App** (Settings → Developer settings → OAuth Apps):
   - Homepage: `https://khan-aroma.com`
   - Authorization callback URL: `https://khan-aroma-cms-auth.<akun>.workers.dev/callback`
   - Scopes: `api`
3. Isi environment variable Worker:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET` (encrypt)
   - `ALLOWED_DOMAINS`: `khan-aroma.com, *.khan-aroma.com, staging.khan-aroma.com`
4. `base_url` di `public/admin/config.yml` sudah menunjuk ke Worker yang
   di-deploy (`sveltia-cms-auth.putra-m-tampubolon.workers.dev`). Pastikan
   `ALLOWED_DOMAINS` mencakup `khan-aroma.com` dan `staging.khan-aroma.com`,
   dan callback OAuth App adalah `<WORKER_URL>/callback`.
5. Undang editor sebagai collaborator repo dengan akses **Write**.

> Alternatif tanpa Worker: **Sveltia CMS Authenticator** (layanan publik) atau
> OAuth app lewat Netlify. Worker lebih aman untuk domain produksi.

---

## 3. Kerja lokal

Sveltia memakai **File System Access API** (Chrome/Edge/Brave), bukan proxy
server. `local_backend` sengaja tidak dipakai — opsi itu diabaikan Sveltia.

```bash
astro dev --background          # http://localhost:4321
```

Buka **http://localhost:4321/admin/index.html** (bukan `/admin/`), klik
*Work with local repository*, lalu pilih folder repo ini. Perubahan langsung
ditulis ke `src/content/`. Jangan lupa `git diff` sendiri — CMS tidak melakukan
pull/push.

Uji sebelum deploy:

```bash
npm run cms:audit   # config vs konten, harus 0 problem
npm run check
npm run build
```

Halaman admin adalah file statis di `public/`, jadi Astro tidak me-reload-nya
saat file berubah — inilah alasan ia bukan route `.astro`.

---

## 4. Menambah field atau koleksi

Urutannya selalu:

1. Ubah `src/content/schemas.ts` (Zod) lebih dulu.
2. Tambahkan field yang sama di `public/admin/config.yml`, termasuk `hint` bila
   ada aturan editorial. Tentukan juga status terjemahannya: `i18n: true` untuk
   teks yang diterjemahkan, `i18n: duplicate` untuk nilai yang dipakai bersama
   (gambar, urutan, warna, tipe tombol).
3. Isi nilai di file YAML kedua bahasa.
4. `npm run cms:audit` — gagal berarti ada key konten yang belum dikenal CMS,
   blok yang tidak sama antar-bahasa, atau SKU yang hilang di salah satu locale.
5. `npm run check && npm run build`.

`cms-audit` tidak memeriksa tipe, hanya keberadaan key. Tipe tetap dijaga Zod
saat build; kesalahan tipe muncul sebagai error build, bukan error CMS.

---

## 5. Perawatan

- **Versi Sveltia dipatok** di `public/admin/index.html`
  (`@sveltia/cms@0.253.1`). Jangan ganti ke `latest`: proyek ini masih beta.
  Untuk upgrade, ganti versi, lalu uji lokal: buka setiap entri, simpan satu,
  dan pastikan `git diff` hanya berisi perubahan yang dimaksud.
- **Jangan menghapus `public/admin/config.yml`** dari build; Cloudflare menyajikan
  `dist/admin/` apa adanya.
- Bila repo dipindah atau branch produksi berubah, perbarui `backend.repo` dan
  `backend.branch`.
- Bila suatu saat pindah ke editorial workflow, tambahkan
  `publish_mode: editorial_workflow`; saat ini commit langsung ke `master`.

---

## 6. Troubleshooting: `*.workers.dev` diblokir ISP

**Gejala.** Saat menekan *Sign In with GitHub*, Chrome menampilkan:

> …normally uses encryption to protect your information… sent back unusual and
> incorrect credentials… because the website uses HSTS.

**Penyebab.** Ini bukan bug CMS atau Worker. Sejumlah ISP di Indonesia
mengarahkan `*.workers.dev` ke halaman blokir. DNS ISP mengembalikan IP
`blockpage.<isp>` dan sertifikat TLS milik halaman blokir itu, bukan sertifikat
`*.workers.dev` — persis yang memicu pesan HSTS di Chrome.

Cek cepat:

```bash
# DNS ISP (akan menunjuk blockpage)
getent hosts sveltia-cms-auth.putra-m-tampubolon.workers.dev

# DNS publik (harus menunjuk Cloudflare 104.x / 172.67.x)
curl -s -H 'accept: application/dns-json' \
  'https://cloudflare-dns.com/dns-query?name=sveltia-cms-auth.putra-m-tampubolon.workers.dev&type=A'
```

Bila hasilnya berbeda, masalahnya di jaringan, bukan di deployment.

### Solusi permanen (disarankan): custom domain untuk Worker

1. Cloudflare dashboard → **Workers & Pages** → `sveltia-cms-auth` →
   **Settings → Domains & Routes → Add → Custom domain**.
2. Pakai subdomain zona yang sudah ada, misalnya `cms-auth.khan-aroma.com`
   (Cloudflare membuat DNS + sertifikat otomatis).
3. Ubah `backend.base_url` di `public/admin/config.yml` menjadi
   `https://cms-auth.khan-aroma.com`.
4. Ubah **Authorization callback URL** GitHub OAuth App menjadi
   `https://cms-auth.khan-aroma.com/callback`.
5. Deploy ulang situs; verifikasi:

   ```bash
   curl -I https://cms-auth.khan-aroma.com/auth
   ```

### Solusi sementara (untuk login hari ini)

- Ganti DNS perangkat/router ke `1.1.1.1` / `8.8.8.8`, atau nyalakan
  Cloudflare WARP / VPN, lalu coba lagi.
- Atau pakai hotspot dari operator lain.
- Setelah jaringan beres, hapus entri HSTS yang tersimpan:
  `chrome://net-internals/#hsts` → **Delete domain security policies** →
  `sveltia-cms-auth.putra-m-tampubolon.workers.dev`, lalu buka ulang.

### Wajib: `ALLOWED_DOMAINS` di Worker

Halaman `/auth` memuat daftar `trustedPatterns`. Bila daftar itu kosong
(`trustedPatterns = []`), popup OAuth menolak mengirim token ke CMS meskipun
login GitHub berhasil. Isi environment variable Worker:

```
GITHUB_CLIENT_ID      = …
GITHUB_CLIENT_SECRET  = …   (encrypt)
ALLOWED_DOMAINS       = khan-aroma.com, *.khan-aroma.com, staging.khan-aroma.com
```

`ALLOWED_DOMAINS` adalah domain **situs** yang boleh memakai Worker, bukan
domain Worker-nya. Setelah mengubah variabel, redeploy Worker dan cek kembali
halaman `/auth` — pola domain harus muncul di `trustedPatterns`.
