# Panduan Database Cloud (Supabase) & Hosting GitHub Pages

Agar aplikasi **Pengumpulan Tugas & Materi** bisa diakses online lewat **GitHub Pages** sekaligus **sinkron antar perangkat (Dosen ↔ Mahasiswa)**, ikuti 2 tahap berikut:

---

## Tahap 1: Buat Database Cloud Gratis di Supabase

1. Buka [https://supabase.com](https://supabase.com), daftar/masuk (bisa pakai akun GitHub), lalu klik **New Project**.
2. Isi nama project (misal: `pengumpulan-tugas-materi`), buat password database, pilih region terdekat (**Singapore**), lalu klik **Create new project**.
3. Setelah project aktif, buka menu **SQL Editor** di sidebar kiri → klik **New query**, lalu jalankan SQL berikut:

```sql
CREATE TABLE IF NOT EXISTS public.records (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (collection, id)
);

ALTER TABLE public.records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read write records"
ON public.records
FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);
```

4. Buka **Project Settings → API** (atau **Data API**), lalu salin:
   - **Project URL** (contoh: `https://abcde12345.supabase.co`)
   - **anon public** API Key
5. Buka file [js/cloud-config.js](js/cloud-config.js) dan tempel kedua nilai tersebut:

```js
window.CLOUD_DB_CONFIG = {
  provider: 'supabase',
  supabaseUrl: 'https://abcde12345.supabase.co',
  supabaseAnonKey: 'ISI_ANON_PUBLIC_KEY_ANDA_DI_SINI'
};
```

---

## Tahap 2: Upload ke GitHub & Aktifkan GitHub Pages

1. Buat repository baru di [https://github.com/new](https://github.com/new) (misal: `pengumpulan-tugas-materi`, set **Public**).
2. Jalankan perintah berikut di terminal (di dalam folder proyek ini):

```powershell
git init
git add .
git commit -m "Deploy Pengumpulan Tugas & Materi dengan Supabase"
git branch -M main
git remote add origin https://github.com/USERNAME_ANDA/pengumpulan-tugas-materi.git
git push -u origin main
```

3. Buka repository Anda di GitHub → masuk ke **Settings → Pages**.
4. Pada bagian **Build and deployment**:
   - **Source**: pilih **Deploy from a branch**
   - **Branch**: pilih **`main`** dan folder **`/ (root)`** → klik **Save**.
5. Tunggu 1–2 menit, lalu buka link GitHub Pages Anda:
   `https://USERNAME_ANDA.github.io/pengumpulan-tugas-materi/`
