# 🎓 EDUSPHERE 5.0 - Smart Academic Hub
### Portal Pengumpulan Tugas & Repositori Materi Kuliah Terpadu Semester 5

Aplikasi web modern, canggih, dan interaktif yang dirancang khusus untuk memfasilitasi kebutuhan akademik **Mahasiswa** dan **Dosen** pada perkuliahan Semester 5 dengan antarmuka futuristik (*glassmorphism*, dark/light mode, micro-animations, dan sound feedback).

---

## 🌟 Fitur Utama & Keunggulan

### 1. 🔐 Sistem Autentikasi: Pendaftaran Gmail & Login Multi-Role Terpadu
- **Pendaftaran Pengguna Baru Wajib dengan Akun Gmail Sendiri**:
  - Bagi Dosen maupun Mahasiswa yang belum pernah masuk ke aplikasi, disediakan formulir **Daftar Akun Baru**.
  - **Validasi Gmail Pribadi**: Wajib memasukkan alamat Gmail aktif (`@gmail.com`).
  - **Dua Pilihan Registrasi**:
    1. *Formulir Registrasi Lengkap*: Input Nama Lengkap, Akun Gmail, NIM (untuk Mahasiswa) atau NIDN (untuk Dosen), Program Studi, Kata Sandi, dan Konfirmasi Sandi.
    2. *Simulasi Google One-Click Sign-Up*: Pendaftaran instan cepat menggunakan akun Google / Gmail.
- **Antarmuka Login Futuristik**: Tampilan login modern dengan latar belakang *ambient glowing orbs*, form *glassmorphism*, dan animasi partikel.
- **Tab Pemilihan Peran**:
  - **Login Mahasiswa**: Menggunakan Nomor Induk Mahasiswa (NIM) atau alamat Gmail yang telah didaftarkan.
  - **Login Dosen**: Menggunakan Nomor Induk Dosen Nasional (NIDN) atau alamat Gmail dosen.
- **Isolasi Akun Penuh (Strict Role Isolation)**:
  - Saat masuk sebagai Mahasiswa, antarmuka murni akun mahasiswa: **tidak ada akses, tab, atau tombol untuk melihat akun/portal dosen**. Mahasiswa fokus penuh pada tugas dan materi kuliah.
  - Saat masuk sebagai Dosen, antarmuka khusus pengelolaan akademik (manajemen tugas, upload materi, dan penilaian).
- **Fitur Lupa Kata Sandi**:
  - Tombol *Lupa Kata Sandi?* di layar login yang memungkinkan mahasiswa atau dosen mengatur ulang kata sandi mandiri menggunakan NIM / NIDN / Gmail terdaftar.
- **Pengaturan Profil & Keamanan (Di dalam Akun)**:
  - **Ubah Foto Profil**: Dapat memilih dari koleksi avatar estetik atau mengunggah foto profil sendiri dari file komputer.
  - **Ubah Kata Sandi**: Validasi kata sandi lama dan penggantian kata sandi baru.
- **Tombol Keluar / Logout**: Mengakhiri sesi akun dengan aman dan kembali ke layar login untuk berganti pengguna.

#### 🔑 Akun & Kredensial Demo Bawaan:
| Peran | Nama Pengguna | NIM / NIDN / Identifier | Password |
|:------|:--------------|:-----------------------|:---------|
| 👨‍🎓 **Mahasiswa (Utama)** | Ahmad Gus Permana | `20220801045` *(atau ahmad.gus@student.kampus.ac.id)* | `mahasiswa123` |
| 👨‍🎓 **Mahasiswa (Kedua)** | Fajar Pratama | `20220801012` *(atau fajar.pratama@student.kampus.ac.id)* | `mahasiswa123` |
| 👨‍🏫 **Dosen Pengampu** | Dr. Ir. Hendra Gunawan, M.Kom | `0412088301` *(atau hendra.gunawan@dosen.kampus.ac.id)* | `dosen123` |

---

### 2. 🎓 Portal Mahasiswa (Bebas Tekanan & Fokus Belajar)
- **Dashboard Akademik**: Statistik tugas aktif, tingkat pengumpulan tugas, rata-rata nilai, study streak, serta pengumuman penting dari dosen pengampu.
- **Tanpa Tekanan Tenggat Waktu (No Deadlines)**: Seluruh batas waktu dan hitung mundur tenggat waktu telah ditiadakan sesuai preferensi pembelajaran mandiri mahasiswa.
- **Tampilan Khusus Mahasiswa**: Fitur *Focus Zone* telah dihilangkan dari menu mahasiswa agar antarmuka ringkas, bersih, dan langsung berfokus pada tugas dan materi kuliah.
- **Repositori 8 Mata Kuliah**: Filter berdasarkan mata kuliah dan tipe file (PDF, PPTX, IPYNB, Figma, DOCX), pencarian cerdas, serta modal *interactive reader preview*.
- **Portal Pengumpulan Tugas**:
  - *Drag & Drop* berkas dengan validasi format dan batas ukuran file.
  - Integrasi tautan *repository* GitHub / Cloud Drive.
  - **Simulasi Radar Pindai Integritas & Plagiasi (Turnitin Similarity Index)** saat proses pengumpulan.
  - **Penerbitan Bukti Tanda Terima Digital Resmi**: Dilengkapi *Security Token*, QR code simulator, dan tombol cetak/simpan PDF.
  - Perayaan efek *Confetti Particle Animation* saat berhasil mengirim tugas.
- **Transkrip & Riwayat Nilai**: Menampilkan nilai angka, umpan balik kualitatif dari dosen, serta status tugas.

---

### 3. 👨‍🏫 Portal Dosen Pengampu
- **Manajemen Tugas**: Buat dan publikasikan tugas kuliah baru lengkap dengan bobot nilai (%), instruksi pengerjaan, dan format file yang diizinkan (tanpa pembatasan deadline).
- **Manajemen Materi**: Unggah materi kuliah baru (PDF/PPTX/Modul), atur nomor pertemuan (1-16), tags, dan rangkuman poin penting.
- **Portal Penilaian Mahasiswa**: Antrean berkas tugas masuk, pemberian nilai (0-100), input catatan evaluasi/feedback, dan **Ekspor Rekap Nilai ke Format CSV / Excel**.

---

## 📚 8 Mata Kuliah Terintegrasi

Aplikasi ini telah dimuat dengan kurikulum lengkap untuk 8 mata kuliah pilihan Semester 5:

| No | Kode | Nama Mata Kuliah | SKS | Dosen Pengampu |
|:--:|:----:|:-----------------|:---:|:---------------|
| **1** | `ADPL-501` | **Analisis dan Design PL** | 3 | Dr. Ir. Hendra Gunawan, M.Kom |
| **2** | `AIK-502` | **AIK4** (Al-Islam & Kemuhammadiyahan 4) | 2 | Ust. Prof. Dr. M. Rizal Syarif, M.Ag |
| **3** | `DSC-503` | **Data Science** | 3 | Prof. Dr. Dian Pratiwi, M.Sc |
| **4** | `IMK-504` | **Interaksi Manusia dan Komputer** | 3 | Rina Agustina, S.T., M.Cs |
| **5** | `MPTI-505` | **Manajemen Proyek Teknologi Informasi** | 3 | Budi Hartono, M.T., PMP |
| **6** | `NLP-506` | **Natural Language Processing** | 3 | Fajar Nugroho, Ph.D. |
| **7** | `PBP-507` | **Pemograman Berbasis Platfrom** | 3 | Kevin Sanjaya, M.Kom |
| **8** | `TTI-508` | **Tata Tulis Ilmiyah** | 2 | Dr. Sri Wahyuni, M.Hum |

---

## 🚀 Cara Menjalankan Aplikasi

Aplikasi ini dirancang dengan fleksibilitas tinggi tanpa ketergantungan *build tool* yang rumit:

### Opsi 1: Buka Langsung di Browser (Paling Mudah)
1. Cukup buka folder ini di File Explorer:
   `c:\Users\GUSP\Documents\FAL SMTS 5\ANALISIS DAN DESIGN PL\TUGAS\pengumpulan tugas dan materi`
2. Klik ganda (**Double click**) file **`index.html`** untuk membukanya langsung di browser (Google Chrome, Microsoft Edge, Mozilla Firefox, dll).

### Opsi 2: Menggunakan Local Web Server (Node.js)
Telah disediakan file `server.js` berbasis Node.js standar (zero dependencies):
1. Buka Terminal / PowerShell di direktori ini.
2. Jalankan perintah:
   ```bash
   npm start
   # atau
   node server.js
   ```
3. Buka browser dan akses:
   👉 **`http://localhost:3000`**

---

## 📂 Struktur File Proyek

```
pengumpulan tugas dan materi/
├── index.html            # Halaman utama aplikasi (Single Page Application responsif)
├── server.js             # Web server lokal Node.js (zero external dependencies)
├── package.json          # Konfigurasi npm script & metadata
├── README.md             # Panduan lengkap dokumentasi sistem
├── css/
│   └── styles.css        # Custom Glassmorphism, efek glow, animasi scanner, custom scrollbar
└── js/
    ├── data.js           # Database mockup 8 mata kuliah, materi, tugas, dan LocalStorage store
    ├── components.js     # Synthesizer Web Audio, toast notification, in-house confetti, countdown
    └── app.js            # Router logika antarmuka, role switching, drag & drop, evaluasi dosen
```

---

## 💡 Teknologi yang Digunakan
- **HTML5 & CSS3 Modern** dengan arsitektur responsif desktop & mobile.
- **Tailwind CSS v3 (CDN)** untuk antarmuka *modern, sleek, glassmorphic UI*.
- **Lucide Icons** untuk ikonografi modern dan bersih.
- **Web Audio API** untuk efek suara interaktif bawaan (*zero external mp3 download*).
- **In-House Canvas Confetti Engine** untuk selebrasi pengumpulan tugas.
- **Browser LocalStorage API** untuk persistensi data dinamis (penambahan tugas, pengumpulan berkas, penilaian, dan reset data).
