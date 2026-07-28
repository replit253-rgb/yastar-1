# Product Requirement Document (PRD) & Sistem Dokumentasi: Yastar SaaS
**Platform Kalkulator Finansial & Simulasi Kelayakan Bisnis Jasa (Barbershop, Salon, Spa, Klinik Kecantikan)**

---

## 📑 Daftar Isi
1. [Ringkasan Eksekutif & Visi Produk](#1-ringkasan-eksekutif--visi-produk)
2. [Arsitektur Sistem & Spesifikasi Teknis](#2-arsitektur-sistem--spesifikasi-teknis)
3. [Desain Antarmuka, Layout & Custom Styling](#3-desain-antarmuka-layout--custom-styling)
4. [Struktur Role & RBAC (Role-Based Access Control)](#4-struktur-role--rbac-role-based-access-control)
5. [Katalog Modul Simulasi & Fitur Pengguna (`/user-portal/*`)](#5-katalog-modul-simulasi--fitur-pengguna-user-portal)
6. [Portal Administrator SaaS (`/admin/*`)](#6-portal-administrator-saas-admin)
7. [Fitur Landing Page & Dynamic CMS System](#7-fitur-landing-page--dynamic-cms-system)
8. [Integrasi Gemini AI Business Advisor](#8-integrasi-gemini-ai-business-advisor)
9. [Alur Pembayaran Manual & Sistem Aktivasi](#9-alur-pembayaran-manual--sistem-aktivasi)
10. [Struktur Database & Skema Data (Drizzle ORM)](#10-struktur-database--skema-data-drizzle-orm)
11. [Daftar Endpoint API Server (`/api/*`)](#11-daftar-endpoint-api-server-api)
12. [Matriks Status Implementasi Fitur (A sampai Z)](#12-matriks-status-implementasi-fitur-a-sampai-z)

---

## 1. Ringkasan Eksekutif & Visi Produk

**Yastar** adalah platform Micro-SaaS berbasis web yang dirancang khusus untuk pemilik usaha bisnis jasa berbasis waktu dan tempat kerja (seperti *Barbershop*, *Salon Kecantikan*, *Spa & Wellness*, serta *Klinik Estetika/Kecantikan*).

### Masalah Utama Industri Jasa
Banyak pemilik usaha jasa mengalami kegagalan operasional dan kebocoran finansial karena:
1. **Target Omset yang Tidak Realistis**: Menetapkan target pendapatan tanpa memperhitungkan batas fisik ketersediaan kursi/bed dan jam operasional.
2. **Margin Tergerus Promo & Komisi**: Membuat paket bundling diskon atau skema komisi kapster/stylist secara acak tanpa menghitung *Take Home Pay* vs profit bersih pemilik usaha.
3. **Buta Arus Kas (Runway Crisis)**: Tidak mengetahui seberapa lama bisnis bertahan jika terjadi penurunan omset di periode sepi (*low-season*).
4. **Ketidakmampuan Mengelompokkan Layanan**: Tidak mengetahui menu mana yang menyumbang profit terbesar (Star) dan mana yang hanya membuang waktu dan biaya (Dog).

### Solusi Yastar
Yastar hadir dengan **16 Modul Simulasi Finansial Interaktif** yang mengubah variabel bisnis kompleks menjadi angka target konkret, petunjuk operasional harian, indikator kesehatan bisnis *real-time*, serta laporan eksekutif yang siap dicetak atau dikirim via WhatsApp.

---

## 2. Arsitektur Sistem & Spesifikasi Teknis

Sistem Yastar dibangun dengan arsitektur **Full-Stack JavaScript/TypeScript** yang mengutamakan performa, kemudahan navigasi, dan keamanan data:

```
+-----------------------------------------------------------------------------------+
|                                 YASTAR SAAS ARCHITECTURE                           |
+-----------------------------------------------------------------------------------+
|  [ Frontend Web Client ]                                                          |
|  - React 18 + TypeScript + Vite + Wouter Router                                   |
|  - Tailwind CSS v4 + Shadcn UI + Lucide Icons                                     |
|  - Layout Canvas: Max Width 1600px (Widescreen Optimized)                         |
|  - Hidden Visual Scrollbars Across All Modules (100% Native Functional Scroll)     |
+-----------------------------------------------------------------------------------+
                                         |
                                (HTTP REST APIs)
                                         v
+-----------------------------------------------------------------------------------+
|  [ Backend API Server ]                                                           |
|  - Node.js + Express.js Framework                                                 |
|  - Authentication: Custom Token/Session Auth                                      |
|  - AI Engine: Gemini 2.5 Flash / 2.0 Flash via @google/genai SDK                   |
|  - CMS Engine: Dynamic Landing Page Content Store                                 |
+-----------------------------------------------------------------------------------+
                                         |
                                (Drizzle ORM Engine)
                                         v
+-----------------------------------------------------------------------------------+
|  [ Database Layer ]                                                               |
|  - PostgreSQL Database (Production Ready)                                         |
|  - In-Memory Fallback Engine (Development & Fast Instant Testing)                 |
+-----------------------------------------------------------------------------------+
```

### Stack Teknologi Utama:
* **Frontend**: React 18, TypeScript, Tailwind CSS v4 (`@import "tailwindcss";`), Wouter Router, Lucide React Icons, Shadcn UI Components.
* **Backend**: Node.js, Express.js.
* **Database & ORM**: PostgreSQL, Drizzle ORM dengan *In-Memory Store Fallback Engine* untuk fleksibilitas testing.
* **AI Engine**: `@google/genai` SDK dengan model Gemini 2.5 Flash / Gemini 2.0 Flash untuk analisa finansial & generator copy promosi.
* **Format Mata Uang**: helper `formatIDR` standar Indonesia (Rp) untuk konsistensi angka finansial.

---

## 3. Desain Antarmuka, Layout & Custom Styling

Antarmuka Yastar dirancang dengan prinsip **Desktop-First Precision** & **Clean Modern Aesthetic**:

1. **Lebar Kontainer Maksimal (Widescreen 1600px)**:
   * Seluruh *Main Content Area* pada portal pengguna (`/user-portal/*`), portal admin (`/admin/*`), dan editor CMS disesuaikan menjadi `max-w-[1600px] w-full mx-auto`.
   * Margin layar diminimalkan (`px-3 sm:px-6 py-5`) sehingga seluruh tabel, kartu simulasi, dan grafik dapat tampil luas tanpa desak-desakan.

2. **Penyembunyian Tampilan Scrollbar Visual (Hidden Scrollbar)**:
   * Batang *scrollbar* visual disembunyikan di seluruh halaman dan elemen scroll melalui CSS global di `src/index.css`:
     ```css
     *::-webkit-scrollbar {
       display: none;
       width: 0px;
       height: 0px;
     }
     * {
       -ms-overflow-style: none;
       scrollbar-width: none;
     }
     ```
   * **Fungsi & Fitur Scroll Tetap 100% Aktif**: Pengguna tetap bisa melakukan *scrolling* menggunakan wheel mouse, trackpad, maupun geseran sentuh pada perangkat mobile secara mulus.

3. **Collapsible Navigation Sidebar**:
   * Sidebar navigasi di `/user-portal/*` berkonsep *Collapsible*.
   * State posisi sidebar (terbuka/tertutup) disimpan di `localStorage` (`yastar_sidebar_collapsed`).
   * Dilengkapi *Tooltip* interaktif saat posisi sidebar tertutup.

4. **Skema Warna & Tipografi**:
   * Palette utama: *Emerald Green* (`hsl(158, 64%, 32%)`) dipadu dengan *Dark Slate* untuk latar belakang yang tenang dan profesional.
   * Mendukung mode terang (*Light Mode*) dan mode gelap (*Dark Mode*) secara penuh.

---

## 4. Struktur Role & RBAC (Role-Based Access Control)

Yastar menerapkan sistem kontrol akses 3-Role yang fleksibel dan dapat dikonfigurasi secara mendalam oleh Admin:

```
+-----------------------------------------------------------------------------------+
|                                 ROLE ACCESS MATRIX                                |
+--------------------------+--------------------------+-----------------------------+
| 1. userFree (Gratis)     | 2. userPremium (Berbayar)| 3. admin (Sistem SaaS)      |
+--------------------------+--------------------------+-----------------------------+
| - Akses Modul Dasar      | - Tier Starter & Pro     | - Portal Akses /admin/*     |
| - Maksimal 2 Skenario    | - Limit Skenario 15 /    | - Manajemen Akun User       |
| - Tanpa Ekspor PDF/Excel |   Unlimited              | - Approval Pembayaran       |
| - Banner Upgrade Active  | - Ekspor Laporan Lengkap | - Matriks Akses Modul RBAC  |
|                          | - Akses AI Advisor & Pro | - CMS Landing Page Editor   |
+--------------------------+--------------------------+-----------------------------+
```

### A. Role 1: `userFree`
* **Target Pengguna**: Pemilik bisnis yang baru mencoba aplikasi.
* **Akses Modul Default**: Target Mundur, Hitung HPP, Uji Harga Jual.
* **Fitur & Batasan**:
  * Maksimal menyimpan **2 Skenario**.
  * Dibatasi dari fitur ekspor file (PDF/Excel) dan AI Advisor.
  * Menampilkan *Renewal/Upgrade Banner* di bagian atas portal.

### B. Role 2: `userPremium` (Tier Starter & Professional)
* **Tier Starter**:
  * Kuota skenario hingga **15 Skenario**.
  * Membuka modul Bundling Promo, Komisi Staf, BEP Usaha, Pajak UMKM, & Target Staf.
  * Fitur Ekspor PDF/Excel Skenario.
* **Tier Professional**:
  * Kuota skenario **Unlimited**.
  * Membuka seluruh modul canggih: Benchmark Industri, Kapasitas Kursi, Matriks Menu BCG, Ketahanan Arus Kas, Komparasi Skenario A/B, Ekspansi Cabang, Pinjaman Modal, dan Laporan Eksekutif.
  * Akses penuh **AI Business Advisor (Gemini AI)**.

### C. Role 3: `admin`
* **Hak Akses**: Mengelola seluruh sistem SaaS Yastar via `/admin/*`.
* **Fitur Utama**:
  * Mengubah Tier paket akun pengguna (`free`, `starter`, `professional`).
  * *Override* kuota skenario kustom per akun pengguna.
  * *Approval* pembayaran manual perpanjangan/upgrade paket.
  * Mengatur matriks izin modul individual untuk masing-masing Tier di Halaman **Manajemen Roles & Akses Modul**.
  * Mengedit konten Landing Page secara dinamis melalui **CMS Editor**.

---

## 5. Katalog Modul Simulasi & Fitur Pengguna (`/user-portal/*`)

Berikut adalah 16 Modul Simulasi Finansial dan Fitur Utama yang aktif di Portal Pengguna:

### 1. Dashboard & Widget Live Target Health Check (`/user-portal/beranda`)
* **Kartu Target Bisnis Bulan Ini**: Pengguna dapat memasukkan Target Laba Bersih, Biaya Tetap, Rata-rata Tarif Tiket, dan Realisasi Jumlah Klien terkini.
* **Visual Progress Bar**: Menampilkan persentase pencapaian target laba secara langsung, estimasi omset yang terkumpul, serta sisa kuota klien harian yang dibutuhkan untuk mengunci laba bulan ini.
* **Navigasi Cepat**: Akses langsung 1-klik ke seluruh 16 modul simulasi.

### 2. Hub Simulasi Bisnis (`/user-portal/simulation-hub`)
* Katalog terstruktur seluruh modul simulasi yang dikelompokkan ke dalam kategori:
  * *Target & Finansial*
  * *Operasional & Staf*
  * *Strategi & Laporan*
  * *Lainnya & Utilitas*

### 3. Engine Kalkulator Target Mundur (`/user-portal/target-mundur`)
* **Konsep**: Menghitung mundur dari target laba bersih bulanan yang diinginkan pemilik bisnis.
* **Output**:
  * Total omset bulanan yang wajib dicapai.
  * Kebutuhan jumlah transaksi klien bulanan & harian.
  * Quota transaksi harian per kapster/stylist.
  * Persentase utilisasi jam kerja operasional.
  * Alert Kelayakan Finansial (🟢 Realistis, 🟡 Perlu Waspada, 🔴 Risiko Tinggi).

### 4. Kalkulator HPP & COGS Jasa (`/user-portal/hpp`)
* Breakdown biaya bahan baku/consumables per sesi pengerjaan (misal: krim creambath, vitamin, sampo, sarung tangan).
* Perhitungan alokasi biaya tenaga kerja langsung per layanan.
* Analisis Margin Kotor (Gross Margin %) per jenis layanan.

### 5. Titik Impas Usaha / BEP (`/user-portal/bep-usaha`)
* Menghitung Break-Even Point (BEP) dalam unit transaksi dan total omset nominal rupiah per bulan.
* Menganalisis ambang batas aman usaha agar tidak mengalami kerugian operasional.

### 6. Uji Harga Jual (`/user-portal/harga-jual`)
* Menguji penetapan harga layanan berdasarkan target margin (%) atau markup.
* Menyimulasikan dampak perubahan harga jual terhadap volume penjualan dan proyeksi laba bersih.

### 7. Simulasi Bundling & Diskon Promo (`/user-portal/bundling`)
* Menguji kelayakan paket promo kombinasi (contoh: *Paket Gunting + Creambath + Hair Vitamin*).
* Menghitung rasio sisa margin kotor pasca-diskon dan tambahan volume transaksi yang dibutuhkan agar promo tidak menggerus profit.

### 8. Simulasi Komisi Staf Berjenjang (`/user-portal/komisi`)
* Merancang skema komisi bertingkat (*Tiered Commission*) berdasarkan omset atau jumlah klien yang dilayani per bulan.
* Menghitung total *Take Home Pay* (Gaji Pokok + Komisi) staf vs profit bersih simpanan pemilik usaha.

### 9. Target Harian Per Staf (`/user-portal/target-staf`)
* Memecah target bulanan usaha menjadi kuota harian/mingguan konkret per kapster/terapis/stylist.
* Menyediakan lembar instruksi *briefing* harian tim operasional.

### 10. Matriks Kapasitas Kursi & Staf (`/user-portal/kapasitas-kursi`)
* Menganalisis batas kapasitas fisik tempat usaha berdasarkan jumlah kursi/bed, durasi pengerjaan rata-rata per layanan, dan jam buka outlet.
* Menghitung *Maximum Theoretical Revenue* dan mendeteksi *bottleneck* operasional (apakah kekurangan kursi atau kekurangan staf).

### 11. Matriks Menu & Margin BCG (`/user-portal/matriks-menu`)
* Memetakan seluruh layanan salon/barbershop ke dalam 4 Kuadran BCG Matrix:
  * **Stars**: Margin Tinggi, Volume Tinggi (Layanan Unggulan Utama).
  * **Cash Cows**: Margin Rendah, Volume Tinggi (Penyumbang Arus Kas Stabil).
  * **Question Marks**: Margin Tinggi, Volume Rendah (Potensi Promo Bundling).
  * **Dogs**: Margin Rendah, Volume Rendah (Kandidat Hapus/Ubah Harga).

### 12. Simulasi Ketahanan Arus Kas & Crisis Buffer (`/user-portal/ketahanan-kas`)
* Menguji daya tahan kas (*Runway*) jika usaha mengalami penurunan omset ekstrim sebesar 30%, 50%, atau 80% akibat musim sepi (*low-season*) atau renovasi.
* Menghitung rekomendasi jumlah Dana Darurat Operasional ideal (6 bulan biaya tetap).

### 13. Benchmark Industri Jasa Lokal (`/user-portal/benchmark`)
* Membandingkan rasio indikator keuangan usaha Anda (Barbershop, Salon, Spa, Klinik Estetika) dengan standar rata-rata industri jasa di Indonesia.
* Evaluasi rasio beban gaji (% dari omset) dan net profit margin.

### 14. Estimasi Pajak UMKM (`/user-portal/pajak`)
* Estimasi perhitungan PPh Final UMKM 0,5% sesuai PP 55/2022 maupun skema umum PPh Pasal 17.

### 15. Kelayakan Cabang Baru / Ekspansi (`/user-portal/ekspansi`)
* Simulasi kelayakan pembukaan outlet cabang baru.
* Menghitung estimasi *Payback Period* (periode pengembalian modal) dan *Return on Investment* (ROI %).

### 16. Simulasi Pinjaman Modal Kerja (`/user-portal/pinjaman`)
* Perhitungan skema angsuran bulanan, total bunga, dan proyeksi beban cicilan terhadap arus kas bulanan usaha.

### 17. Perbandingan Skenario Side-by-Side A/B (`/user-portal/komparasi-skenario`)
* Membandingkan hingga 3 skenario keputusan bisnis yang telah disimpan secara berdampingan.
* Menampilkan indikator *delta* (selisih) laba bersih, biaya tetap, omset, dan BEP antar skenario.

### 18. Laporan & Ringkasan Eksekutif (`/user-portal/laporan-eksekutif`)
* Mengkompilasi seluruh angka keputusan penting menjadi laporan eksekutif siap cetak (*Print-Ready*).
* **Fitur WhatsApp 1-Klik**: Tombol *Kirim via WhatsApp* yang otomatis memformat teks laporan menjadi draf rapi lengkap dengan poin dan cetak tebal (*bold*) untuk dikirim langsung ke partner bisnis/investor.

### 19. Manajemen Skenario Tersimpan (`/user-portal/skenario`)
* Menyimpan, menduplikasi, mengubah, dan menghapus skenario simulasi finansial.
* Ekspor skenario ke format laporan PDF & spreadsheet Excel.

### 20. Pengingat Masa Aktif Paket & Renewal WhatsApp (`/user-portal/beranda`)
* Banner pengingat perpanjangan paket saat masa aktif tersisa <= 7 hari.
* Tombol WhatsApp 1-Klik yang membuka obrolan ke Admin dengan draf pesan perpanjangan otomatis.

---

## 6. Portal Administrator SaaS (`/admin/*`)

Portal Admin dirancang khusus untuk pengelola SaaS Yastar dengan layout lebar 1600px dan antarmuka modern:

1. **Dashboard & Overview SaaS (`/admin/dashboard` / `/admin/overview`)**:
   * Statistik Total Akun Pengguna, Akun Premium Aktif, Estimasi Pendapatan, dan Total Skenario yang dibuat pengguna.
   * Log aktivitas sistem terbaru.

2. **Manajemen Akun Pengguna (`/admin/accounts` / `/admin/akun`)**:
   * Pencarian dan pemfilteran daftar pengguna.
   * Edit Tier Paket (`free`, `starter`, `professional`).
   * Pengaturan manual tanggal mulai dan tanggal kadaluarsa paket (*Active Until*).
   * *Override* kuota maksimum skenario per akun.
   * Tombol aktivasi instant.

3. **Manajemen Role & Akses Modul RBAC (`/admin/roles`)**:
   * Pengaturan matriks hak akses modul untuk setiap Tier secara rinci.
   * Menentukan modul apa saja yang dapat diakses oleh paket Free, Starter, maupun Professional.

4. **Approval Pembayaran Manual (`/admin/payments` / `/admin/pembayaran`)**:
   * Meninjau bukti transfer pembayaran manual dari pengguna.
   * Aksi *Approve* (otomatis mengaktifkan paket & memperbarui tanggal kadaluarsa) atau *Reject*.

5. **CMS Landing Page Editor (`/admin/cms`)**:
   * Mengubah teks Hero Title, Subtitle, Fitur Unggulan, Harga Paket, Testimoni, FAQ, dan Nomor WhatsApp Support yang tampil di Landing Page publik secara *real-time* tanpa mengedit kode.

6. **System Audit Logs (`/admin/logs`)**:
   * Memantau riwayat aktivitas admin dan perubahan sistem.

---

## 7. Fitur Landing Page & Dynamic CMS System

Halaman publik utama Yastar (`/`) merupakan Landing Page modern yang terintegrasi secara dinamis dengan **CMS Engine**:

* **Hero Section**: Judul utama interaktif, deskripsi solusi, dan tombol ajakan bertindak (*CTA Trial/Login*).
* **Fitur & Modul Showcase**: Kartu interaktif yang menampilkan 16 modul kalkulator finansial.
* **Tabel Komparasi Paket (Pricing Section)**: Menampilkan pilihan paket Free, Starter, dan Professional lengkap dengan tombol daftar.
* **Testimoni & FAQ**: Jawaban atas pertanyaan umum seputar kalkulator finansial usaha jasa.
* **Penyimpanan CMS di Database**: Seluruh teks dan konfigurasi Landing Page disimpan di tabel `cms_landing` dan dapat diedit kapan saja melalui Portal Admin (`/admin/cms`).

---

## 8. Integrasi Gemini AI Business Advisor

Yastar memanfaatkan **Google Gemini AI SDK** (`@google/genai`) pada backend server-side (`/api/ai/advisor`) untuk memberikan nilai tambah bagi pengguna:

1. **Diagnosis Finansial Otomatis**:
   * Menganalisis parameter input dari kalkulator pengguna (target laba, HPP, komisi, biaya tetap).
   * Memberikan evaluasi kritis mengenai risiko operasional dan rekomendasi perbaikan harga/staf.

2. **Marketing Announcement Generator**:
   * Generator draf pesan promosi otomatis untuk **WhatsApp Blast** pelanggan.
   * Draf caption **Instagram / TikTok** lengkap dengan hashtag relevan.
   * Headline teks poster promo salon/barbershop.

3. **Widget & Panel Konsultasi AI**:
   * Dapat diakses di modul terpisah (`/user-portal/ai-advisor`) maupun melalui *Side Panel Widget* di dalam halaman kalkulator finansial.

---

## 9. Alur Pembayaran Manual & Sistem Aktivasi

```
+-----------------------------------------------------------------------------------+
|                           ALUR PEMBAYARAN MANUAL YASTAR                           |
+-----------------------------------------------------------------------------------+
|  1. Pengguna klik "Upgrade Paket" di Portal Pengguna                              |
|  2. Sistem menampilkan Rincian Rekening Bank & QRIS Admin                         |
|  3. Pengguna melakukan transfer & klik "Konfirmasi via WhatsApp"                  |
|  4. Pesan WhatsApp otomatis terformat berisi rincian Akun & Paket                 |
|  5. Admin membuka Portal Admin (`/admin/pembayaran`) & meninjau pembayaran        |
|  6. Admin klik "Approve" -> Status Akun Pengguna otomatis aktif menjadi Premium    |
+-----------------------------------------------------------------------------------+
```

---

## 10. Struktur Database & Skema Data (Drizzle ORM)

Database Yastar menggunakan skema Drizzle ORM yang didefinisikan pada `/lib/db/src/schema`:

1. **`accounts`**:
   * `id`: Serial Primary Key
   * `email`, `passwordHash`, `role` (`userFree`, `userPremium`, `admin`)
   * `tier` (`free`, `starter`, `professional`)
   * `businessName`, `ownerName`, `phone`
   * `scenarioLimits`: Integer (kuota skenario)
   * `moduleAccess`: JSON (override izin modul kustom)
   * `activeUntil`: Timestamp (tanggal kadaluarsa paket)

2. **`scenarios`**:
   * `id`: Serial Primary Key
   * `accountId`: Foreign Key to `accounts`
   * `title`, `moduleType` (misal: `target_mundur`, `hpp`, `bundling`, `komisi`)
   * `inputs`: JSON (parameter kalkulasi)
   * `outputs`: JSON (hasil kalkulasi)

3. **`account_history`**:
   * `id`: Serial Primary Key
   * `accountId`: Foreign Key
   * `actionType` (`upgrade`, `renewal`, `override`)
   * `notes`: Text

4. **`cost_items`**:
   * `id`: Serial Primary Key
   * `scenarioId`: Foreign Key
   * `itemName`, `unitCost`, `category`

5. **`cms_landing`**:
   * `id`: Serial Primary Key
   * `content`: JSON (menyimpan seluruh konfigurasi teks Landing Page)
   * `updatedAt`: Timestamp

---

## 11. Daftar Endpoint API Server (`/api/*`)

| Endpoint | Method | Deskripsi |
| :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Login akun pengguna / admin |
| `/api/auth/register` | `POST` | Pendaftaran akun pengguna baru |
| `/api/auth/me` | `GET` | Mengambil data sesi & profil akun aktif |
| `/api/scenarios` | `GET`, `POST` | Mengambil & menyimpan skenario simulasi |
| `/api/scenarios/:id` | `PUT`, `DELETE` | Mengubah & menghapus skenario tersimpan |
| `/api/ai/advisor` | `POST` | Konsultasi finansial & generator copy promo via Gemini AI |
| `/api/cms/landing` | `GET`, `PUT` | Mengambil & mengupdate konten Landing Page CMS |
| `/api/admin/accounts` | `GET`, `POST` | Manajemen daftar akun pengguna oleh Admin |
| `/api/admin/accounts/:id` | `PUT`, `DELETE` | Update tier, kuota, & tanggal aktif pengguna |
| `/api/admin/payments` | `GET`, `POST` | Daftar & approval pembayaran manual |

---

## 12. Matriks Status Implementasi Fitur (A sampai Z)

Seluruh fitur dan modul di bawah ini telah **100% diimplementasikan, diuji, dan berfungsi sempurna**:

| Fitur / Modul | Rute Halaman | Status Implementasi |
| :--- | :--- | :---: |
| **AI Business Advisor (Gemini AI)** | `/user-portal/ai-advisor` | ✅ Aktif (100%) |
| **Alur Pembayaran Manual & Approval** | `/admin/payments` | ✅ Aktif (100%) |
| **Benchmark Industri Jasa Lokal** | `/user-portal/benchmark` | ✅ Aktif (100%) |
| **Breakdown Target Harian Staf** | `/user-portal/target-staf` | ✅ Aktif (100%) |
| **CMS Landing Page Editor** | `/admin/cms` | ✅ Aktif (100%) |
| **Collapsible Navigation Sidebar** | `/user-portal/*` | ✅ Aktif (100%) |
| **Estimasi Pajak UMKM** | `/user-portal/pajak` | ✅ Aktif (100%) |
| **Hidden Scrollbar (Smooth Native Scroll)** | *Global CSS* | ✅ Aktif (100%) |
| **Kalkulator HPP & COGS Jasa** | `/user-portal/hpp` | ✅ Aktif (100%) |
| **Kalkulator Target Mundur Profit** | `/user-portal/target-mundur` | ✅ Aktif (100%) |
| **Kelayakan Cabang Baru (Ekspansi)** | `/user-portal/ekspansi` | ✅ Aktif (100%) |
| **Laporan & Ringkasan Eksekutif** | `/user-portal/laporan-eksekutif` | ✅ Aktif (100%) |
| **Live Target Health Check Widget** | `/user-portal/beranda` | ✅ Aktif (100%) |
| **Manajemen Role & Akses Modul RBAC** | `/admin/roles` | ✅ Aktif (100%) |
| **Matriks Kapasitas Kursi & Staf** | `/user-portal/kapasitas-kursi` | ✅ Aktif (100%) |
| **Matriks Menu & Margin BCG** | `/user-portal/matriks-menu` | ✅ Aktif (100%) |
| **Perbandingan Skenario Side-by-Side A/B**| `/user-portal/komparasi-skenario`| ✅ Aktif (100%) |
| **Simulasi Bundling & Diskon Promo** | `/user-portal/bundling` | ✅ Aktif (100%) |
| **Simulasi Ketahanan Arus Kas & Crisis** | `/user-portal/ketahanan-kas` | ✅ Aktif (100%) |
| **Simulasi Komisi Staf Berjenjang** | `/user-portal/komisi` | ✅ Aktif (100%) |
| **Simulasi Pinjaman Modal Kerja** | `/user-portal/pinjaman` | ✅ Aktif (100%) |
| **Titik Impas Usaha (BEP)** | `/user-portal/bep-usaha` | ✅ Aktif (100%) |
| **Uji Harga Jual** | `/user-portal/harga-jual` | ✅ Aktif (100%) |
| **Widescreen Layout (Max Width 1600px)** | *Global Layouts* | ✅ Aktif (100%) |

---
*Dokumen PRD ini disusun secara akurat sesuai dengan kode sumber aplikasi Yastar SaaS per Juli 2026.*
