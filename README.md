# ⚖️ Si-Waris — Solusi Pembagian Waris untuk Umat

<p align="center">
  <img src="assets/timbangan2.png" alt="Logo Si-Waris" width="140" style="border-radius: 12px; box-shadow: 0 8px 24px rgba(0, 86, 179, 0.2);" />
</p>

<p align="center">
  <b>Aplikasi kalkulator pembagian harta warisan (faraidh) dan instrumen keuangan syariah berbasis web modern, akurat, dan transparan sesuai ketentuan Al-Qur'an dan Sunnah.</b>
</p>

<p align="center">
  <a href="https://siwarisapp.vercel.app/"><img src="https://img.shields.io/badge/Live%20Demo-siwarisapp.vercel.app-0056b3?style=for-the-badge&logo=vercel" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/PWA-Ready%20%26%20Offline-10b981?style=for-the-badge&logo=pwa" alt="PWA Ready" />
  <img src="https://img.shields.io/badge/Lisensi-MIT-f59e0b?style=for-the-badge" alt="License MIT" />
</p>

---

## 🌐 Demo Langsung

Aplikasi ini telah aktif dan dapat diakses langsung tanpa instalasi melalui tautan berikut:  
👉 **[https://siwarisapp.vercel.app/](https://siwarisapp.vercel.app/)**

---

## 📖 Tentang Si-Waris

**Si-Waris** dibangun untuk memberikan kemudahan bagi umat Islam dalam menghitung pembagian harta peninggalan (*tirkah*) kepada para ahli waris yang berhak secara adil, proporsional, dan ilmiah menurut kaidah Fiqih Mawaris (Faraidh). 

Selain kalkulator waris, aplikasi ini juga menyediakan edukasi dalil Al-Qur'an (Surah An-Nisa: 11–12), deteksi ahli waris yang terhalang (*mahjub*), visualisasi diagram lingkaran, serta kalkulator muamalah syariah (*Mudharabah*, *Musyarakah*, dan *Bagi Hasil Perbankan*).

---

## ✨ Fitur Utama

### 1. 🧮 Kalkulator Waris Syar'i (Faraidh Engine)
- **Pengurangan Kewajiban Pra-Waris:** Memperhitungkan biaya tajhiz (pengurusan jenazah), pelunasan utang pewaris, dan wasiat (maksimal 1/3 dari harta bersih).
- **Klasifikasi Ahli Waris Lengkap:** Suami, Istri, Anak Laki-laki, Anak Perempuan, Cucu Laki-laki, Cucu Perempuan, Ayah, Ibu, Kakek, Nenek, Saudara Laki-laki, dan Saudara Perempuan.
- **Logika Fiqih Otomatis:** Perhitungan *Dzawil Furudh* (bagian pasti: 1/2, 1/4, 1/8, 2/3, 1/3, 1/6), *Ashabah* (sisa 2:1 antara laki-laki dan perempuan), serta *Radd* sederhana.

### 2. 🛡️ Deteksi Ahli Waris Terhalang (*Mahjub / Hijab Hirman*)
- Mengedukasi pengguna dengan memberikan keterangan jelas mengapa seorang kerabat tidak mendapatkan warisan saat kerabat yang berderajat lebih dekat masih ada:
  - **Kakek** terhalang oleh **Ayah** (*Al-Hujub bil Ab*).
  - **Nenek** terhalang oleh **Ibu** (*Al-Hujub bil Umm*).
  - **Cucu** terhalang oleh **Anak Laki-laki**.
  - **Saudara** terhalang oleh **Ayah** atau keturunan laki-laki (**Anak/Cucu**).

### 3. 📊 Visualisasi Grafik Lingkaran (Donut Chart)
- Didukung oleh **Chart.js** untuk merender diagram proporsi pembagian secara interaktif.
- Menampilkan persentase hak dan nominal Rupiah pada setiap irisan ahli waris.

### 4. 📄 Ekspor Laporan & Berbagi Hasil
- **Unduh PDF Resmi:** Menghasilkan dokumen laporan format A4 dengan tata letak rapi, nomor laporan unik, penanggalan Masehi & Hijriyah, serta ringkasan harta.
- **Ekspor Excel (.xls):** Tabel perhitungan yang dapat diedit langsung di spreadsheet.
- **Salin Link Hasil (Shareable URL):** Memungkinkan pembagian hasil simulasi lewat satu klik tautan tanpa perlu database backend.

### 5. 📱 Progressive Web App (PWA) & Mode Offline
- Dapat diinstal di layar utama perangkat (*Add to Home Screen*) pada Android, iOS, maupun Desktop.
- Didukung *Service Worker* (`sw.js`) sehingga tetap dapat digunakan menghitung waris meskipun tanpa koneksi internet.

### 6. 🕌 Kalkulator Akad Muamalah Tambahan
- **Kalkulator Mudharabah:** Simulasi pembagian laba usaha antara pemilik modal (*Shahibul Maal*) dan pengelola (*Mudharib*).
- **Kalkulator Musyarakah:** Simulasi bagi hasil kemitraan modal usaha.
- **Kalkulator Bagi Hasil Bank:** Simulasi nisbah simpanan/deposito syariah perbankan.

### 7. 🎨 UI/UX & Aksesibilitas Modern
- Jam digital real-time dilengkapi penanggalan Masehi dan Hijriyah.
- Mode Gelap & Mode Terang (*Dark/Light Mode*) dengan penyimpanan otomatis.
- Navigasi ramah aksesibilitas (*Skip Link*, ARIA Labels, dan outline fokus keyboard).
- Carousel ayat-ayat waris interaktif dengan dukungan *touch swipe* dan *autoplay*.

---

## 🛠️ Arsitektur & Teknologi

| Komponen | Teknologi | Keterangan |
|---|---|---|
| **Frontend Core** | HTML5 Semantik, CSS3 Modern, Vanilla JavaScript (ES6+) | Ringan, cepat, dan tanpa dependensi framework berat |
| **Grafik** | [Chart.js 4.4](https://www.chartjs.org/) | Diagram donat interaktif dan responsif |
| **PDF Generator** | [jsPDF](https://github.com/parallax/jsPDF) + [AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) | Pembuatan dokumen laporan PDF langsung di sisi klien |
| **Icons & Font** | Font Awesome 6.4 & Google Fonts (Montserrat) | Ikonografi syariah dan tipografi elegan |
| **PWA & Offline** | Web App Manifest & Service Worker API | Caching aset dan kemampuan instalasi perangkat |
| **Deployment** | [Vercel](https://vercel.com/) | CI/CD otomatis terintegrasi dari repositori GitHub |

---

## 📂 Struktur Direktori

```text
Siwaris/
├── assets/                 # Ikon dan aset gambar resolusi tinggi
│   ├── timbangan.png
│   └── timbangan2.png
├── index.html              # Antarmuka utama aplikasi
├── style.css               # Gaya tampilan (responsif, dark mode, cetak)
├── script.js               # Mesin perhitungan waris, chart, PDF, & interaktivitas
├── manifest.json           # Konfigurasi instalasi PWA
├── sw.js                   # Service Worker untuk caching offline
├── vercel.json             # Konfigurasi header keamanan & caching Vercel
└── README.md               # Dokumentasi proyek
```

---

## 🚀 Menjalankan Secara Lokal

Bagi yang ingin menjalankan atau mengembangkan proyek ini di komputer lokal:

1. **Clone Repositori:**
   ```bash
   git clone https://github.com/rlfian/Siwaris.git
   cd Siwaris
   ```

2. **Jalankan Aplikasi:**
   Karena aplikasi ini berbasis *static client-side web*, Anda dapat membukanya langsung:
   - Cukup klik dua kali berkas `index.html` pada browser Anda, **atau**
   - Jalankan local server ringan (disarankan untuk menguji PWA):
     ```bash
     # Menggunakan npx (Node.js)
     npx serve .

     # Atau menggunakan Python 3
     python -m http.server 3000
     ```

3. **Buka di Browser:**
   Akses `http://localhost:3000` di peramban favorit Anda.

---

## 📜 Landasan Dalil Syariat

Seluruh formulasi perhitungan faraidh pada aplikasi ini merujuk kepada ketentuan syariat Islam:
- **Al-Qur'an Surah An-Nisa: 11** — *Ketetapan bagian anak laki-laki, anak perempuan, serta ayah dan ibu.*
- **Al-Qur'an Surah An-Nisa: 12** — *Ketetapan bagian suami, istri, dan pewarisan kalalah (saudara).*
- **Al-Qur'an Surah An-Nisa: 176** — *Penjelasan lanjutan mengenai warisan saudara.*
- **Kaidah Ijma' Ulama & Faraidh** — *Mekanisme Ashabah bil Ghair, Hijab Hirman, serta Radd.*

> *Catatan: Untuk sengketa waris keluarga yang kompleks atau melibatkan banyak generasi bertingkat, disarankan untuk tetap berkonsultasi langsung dengan ulama fiqih atau instansi Pengadilan Agama setempat.*

---

## 👥 Kontributor

Proyek ini dikembangkan oleh **Kelompok 1**:
- Repositori: [https://github.com/rlfian/Siwaris](https://github.com/rlfian/Siwaris)

---

## 📄 Lisensi

Proyek ini dirilis di bawah lisensi [MIT](https://opensource.org/licenses/MIT). Anda bebas untuk menggunakan, mempelajari, memodifikasi, dan menyebarkan aplikasi ini untuk kemaslahatan umat.
