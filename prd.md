# Product Requirement Document (PRD) & Documentation: Yastar SaaS
**Platform Kalkulator Finansial & Simulasi Kelayakan Bisnis Jasa (Barbershop, Salon, Spa, Klinik Kecantikan)**

---

## 1. Ringkasan Eksekutif & Visi Produk

**Yastar** adalah platform Micro-SaaS berbasis web yang dirancang khusus untuk pemilik usaha bisnis jasa berbasis waktu dan tenaga kerja (seperti *Barbershop*, *Salon Kecantikan*, *Spa & Wellness*, serta *Klinik Estetika*). 

Banyak pemilik usaha jasa kesulitan menghitung target finansial secara efisien: mereka sering menetapkan target omset tanpa memperhitungkan batas kapasitas fisik karyawan, komisi, biaya tetap, utilisasi harian, dan daya tahan kas. **Yastar** menyelesaikan masalah ini dengan menyediakan suite kalkulator finansial interaktif yang dapat secara instan menghitung target laba, kelayakan promo bundling, komisi berjenjang, benchmark industri lokal, kapasitas kursi, hingga laporan eksekutif siap cetak.

---

## 2. Struktur Role & Akses Pengguna (*Current Architecture*)

Sistem Yastar menerapkan kontrol akses berbasis role (**Role-Based Access Control / RBAC**) yang terbagi menjadi 3 tingkat pengguna utama:

```
+-----------------------------------------------------------------------------------+
|                                  ROLES SISTEM YASTAR                               |
+--------------------------+--------------------------+-----------------------------+
| 1. userFree (Gratis)     | 2. userPremium (Berbayar)| 3. admin (Sistem SaaS)      |
+--------------------------+--------------------------+-----------------------------+
| - Akses Kalkulator dasar | - Akses Paket Starter &  | - Portal Pengelola Admin    |
| - Maksimal 2 Skenario    |   Professional           | - Manajemen User & Paket    |
| - Tanpa Fitur Ekspor     | - Limit Skenario Lebih   | - Approval Pembayaran       |
| - Fitur Dasar            |   Tinggi / Unlimited     |   Manual                    |
|                          | - Fitur Ekspor Laporan   | - Atur Durasi & Kuota Paket |
|                          | - Akses Benchmark & AI   | - Monitoring Statistik      |
+--------------------------+--------------------------+-----------------------------+
```

### A. Role 1: `userFree` (Pengguna Gratis)
* **Tujuan**: *Lead magnet* dan uji coba langsung fitur utama bagi calon pengguna.
* **Fitur & Batasan**:
  * Akses penuh ke Kalkulator Target Mundur & HPP Dasar.
  * Maksimal penyimpanan **2 Skenario**.
  * Tidak dapat mengekspor laporan (PDF/Excel).
  * Menampilkan *badge* paket "Free" di portal.
  * Terdapat ajakan upgrade (*CTA Upgrade*) saat kuota skenario penuh atau saat mencoba fitur premium.

### B. Role 2: `userPremium` (Pengguna Berbayar — Tier Starter & Professional)
* **Tujuan**: Untuk pemilik bisnis aktif yang membutuhkan penyimpanan skenario tak terbatas dan dokumentasi laporan untuk tim / investor.
* **Tipe Paket**:
  1. **Tier Starter**: Limit hingga 15 skenario, akses ekspor PDF/Excel, akses modul Bundling, Komisi Staf, & BEP Usaha.
  2. **Tier Professional**: Skenario *unlimited*, akses ekspor laporan lengkap, akses indikator Benchmark Industri, Kelayakan Cabang Baru, Simulasi Pinjaman Modal, & Matriks Menu BCG.
* **Fitur & Batasan**:
  * Bebas membuat, menyunting, dan menduplikasi skenario finansial.
  * Fitur Ekspor Laporan Skenario & Laporan Eksekutif Siap Cetak.
  * Manajemen Profil Bisnis & Riwayat Paket.
  * Pemberitahuan masa aktif paket (*expiration date*).

### C. Role 3: `admin` (Administrator Sistem SaaS)
* **Tujuan**: Pengelola utama operasional micro-SaaS Yastar.
* **Fitur & Hak Akses**:
  * Portal terpisah di `/admin/login` & `/admin/dashboard`.
  * **Manajemen Akun Pengguna**: Melihat daftar user, mengubah tier paket (`free`, `starter`, `professional`), mengatur tanggal mulai & kadaluarsa paket secara manual.
  * **Proses Pembayaran Manual**: Meninjau dan menyetujui (*approve/reject*) permohonan upgrade/perpanjangan paket dari pengguna yang melakukan pembayaran manual via Transfer Bank / WhatsApp.
  * **Atur Batas Skenario & Fitur**: Mengatur kuota khusus per akun secara kustom (*override scenario limits*).
  * **Monitoring & Analisis**: Ringkasan total pendaftaran, jumlah skenario aktif, dan pendapatan estimasi.

---

## 3. Fitur Utama & Suite Simulasi (*Implemented As-Is Features*)

### A. Collapsible Navigation Sidebar (`/user-portal/*`)
* **Perilaku Default**: **Tertutup (*Collapsed*)** secara otomatis saat pertama kali dibuka di browser desktop untuk memberikan area kerja kalkulator yang maksimal dan bersih.
* **Fitur Antarmuka**:
  * **Tombol Toggle**: Tombol buka/tutup sidebar berada di header atas dan header sidebar (`PanelLeftClose` / `PanelLeftOpen`).
  * **No-Scrollbar**: Menggunakan utilitas CSS kustom `.no-scrollbar` sehingga daftar menu dapat di-scroll dengan lancar tanpa menampilkan batang *scroll* visual yang mengganggu.
  * **Tooltip Interaktif**: Saat sidebar dalam keadaan tertutup, mengarahkan kursor (*hover*) ke ikon menu akan memunculkan *tooltip* penjelasan nama menu.
  * **Preservasi State**: Pilihan kondisi tertutup/terbuka disimpan di `localStorage` (`yastar_sidebar_collapsed`).

### B. Dashboard Overview Pengguna (`/user-portal/beranda`)
* Ringkasan status paket aktif (`Free`, `Starter`, atau `Professional`).
* Indikator statistik kuota skenario yang telah digunakan.
* Kartu navigasi interaktif ke seluruh modul simulasi finansial.

### C. Engine Kalkulator Target Mundur (`/user-portal/target-mundur`)
* **Input Parameter**: Jenis Bisnis, Jumlah Karyawan, Jam Kerja, Target Laba Bersih, Biaya Tetap, Model Komisi, Daftar Layanan.
* **Hasil Kalkulasi**: Total Klien per Hari/Bulan per Karyawan, Persentase Utilisasi, Margin Laba, dan Alert Kelayakan (🟢 Realistic, 🟡 Warning, 🔴 High Risk).

### D. Kalkulator HPP & COGS Jasa (`/user-portal/hpp`) [Implemented]
* Perhitungan HPP bahan baku/consumables per layanan.
* Estimasi biaya tenaga kerja langsung & overhead operasional.

### E. Titik Impas Usaha (`/user-portal/bep-usaha`) [Implemented]
* Perhitungan BEP unit transaksi & omset minimal dalam rupiah.

### F. Uji Harga Jual (`/user-portal/harga-jual`) [Implemented]
* Penentuan harga dari target margin/markup & estimasi respon laba.

### G. Simulasi Bundling & Diskon Promo (`/user-portal/bundling`) [Implemented]
* Pengujian skema paket combo (misal: "Potong + Creambath").
* Analisis margin laba sebelum vs sesudah diskon.
* Perhitungan rasio volume penjualan promo yang dibutuhkan.

### H. Simulasi Komisi Staf Berjenjang (`/user-portal/komisi`) [Implemented]
* Perancangan skema insentif bertingkat (*tiered commission*) berdasarkan pencapaian target jumlah klien.
* Menghitung total *Take Home Pay* staf vs kontribusi bersih bagi pemilik usaha.

### I. Benchmark Industri Jasa Lokal (`/user-portal/benchmark`) [Implemented]
* Pembanding rasio keuangan usaha (Barbershop, Salon, Spa, Klinik Estetika) terhadap standar industri Indonesia.
* Analisis perbandingan Margin Laba Bersih & Rasio Beban Gaji vs Omset.

### J. AI Business Advisor (Gemini AI) (`/user-portal/ai-advisor`) [Implemented]
* **Fitur Utama**: Konsultan bisnis virtual cerdas berbasis Gemini AI untuk menganalisis data simulasi target laba, HPP, bundling promo, dan komisi staf.
* **Fitur Marketing Generator**: Pembuat otomatis draf teks promosi ramah untuk WhatsApp blast pelanggan, caption Instagram lengkap dengan hashtag, dan headline poster promo.
* **Integrasi Panel**: Dapat diakses langsung melalui modul khusus `/user-portal/ai-advisor` maupun widget *side-panel* di kalkulator finansial.

### K. Matriks Kapasitas Kursi & Staf Operasional (`/user-portal/kapasitas-kursi`) [Implemented - New]
* **Fungsi Utama**: Menghitung batas maksimum transaksi & omset bulanan berdasarkan ketersediaan kursi/bed, durasi pengerjaan rata-rata, jam operasional, dan ketersediaan tim kapster/stylist.
* **Output**: Tingkat Utilisasi Aktual (%), Omset Maksimal Teoretis, serta identifikasi bottleneck operasional (staf vs kursi).

### L. Perbandingan Skenario Side-by-Side (A/B Matrix) (`/user-portal/komparasi-skenario`) [Implemented - New]
* **Fungsi Utama**: Membandingkan hingga 3 skenario strategi bisnis secara berdampingan.
* **Output**: Tampilan delta (selisih) laba bersih, net margin, biaya tetap, dan BEP klien antar skenario untuk mempermudah pengambilan keputusan.

### M. Breakdown Target Harian Staf & Capster (`/user-portal/target-staf`) [Implemented - New]
* **Fungsi Utama**: Mengonversi target laba usaha bulanan menjadi kuota transaksi harian yang dapat dipahami dan dieksekusi langsung oleh tim kapster/stylist.
* **Output**: Kuota transaksi harian/mingguan per staf, target omset harian/staf, dan checklist briefing harian tim.

### N. Matriks Menu Layanan BCG & Margin (`/user-portal/matriks-menu`) [Implemented - New]
* **Fungsi Utama**: Mengelompokkan seluruh menu layanan salon/barbershop ke dalam 4 kuadran matrix (Stars, Cash Cows, Question Marks, Dogs) berdasarkan margin HPP (%) dan volume transaksi.
* **Output**: Rekomendasi strategis menu mana yang harus dijadikan promo utama, dinaikkan harganya, atau digabung dalam paket bundling.

### O. Simulasi Ketahanan Arus Kas & Crisis Buffer (`/user-portal/ketahanan-kas`) [Implemented - New]
* **Fungsi Utama**: Menguji ketahanan kas (Runway) saat omset usaha mendadak turun 30%, 50%, atau 80% (low-season atau renovasi).
* **Output**: Durasi runway bertahan hidup (dalam bulan) dan rekomendasi jumlah Dana Darurat Operasional ideal (6 bulan biaya tetap).

### P. Laporan & Ringkasan Keputusan Eksekutif (`/user-portal/laporan-eksekutif`) [Implemented - New]
* **Fungsi Utama**: Mengkompilasi seluruh hasil simulasi target laba, BEP, dan rasio operasional menjadi lembar laporan eksekutif profesional.
* **Output**: Lembar cetak resmi (Print-ready) & tombol *Salin Teks Ringkasan* untuk dibagikan melalui WhatsApp ke partner bisnis atau investor.

### Q. Pengingat Masa Aktif Paket & Template WhatsApp 1-Klik (`/user-portal/beranda`) [Implemented]
* **Fitur Banner Notifikasi**: Menampilkan *Renewal Banner* otomatis di dashboard saat paket tersisa <= 7 hari atau saat akun gratis.
* **WhatsApp 1-Klik**: Tombol konfirmasi perpanjangan/upgrade paket langsung terhubung ke WhatsApp Admin dengan draf pesan siap kirim (Detail Usaha, Email, & Paket).

### R. Modul Pendukung Lainnya
* **Estimasi Pajak UMKM (`/user-portal/pajak`)**: PPh Final 0,5% UMKM & PPh Normal.
* **Kelayakan Cabang Baru (`/user-portal/ekspansi`)**: Proyeksi ROI & Payback Period.
* **Simulasi Pinjaman Modal (`/user-portal/pinjaman`)**: Cicilan & total beban bunga.
* **Skenario Tersimpan (`/user-portal/skenario`)**: Manajemen dan penghapusan skenario finansial.

---

## 4. Alur Kerja Sistem Pembayaran Manual (Manual Payment Workflow)

```
[User Portal]                                             [Admin Portal]
  |                                                             |
  +---> 1. Klik Upgrade Paket (Starter/Professional)            |
  |                                                             |
  +---> 2. Tampil Rincian Rekening Bank / QRIS                  |
  |                                                             |
  +---> 3. User melakukan Transfer & Kirim Konfirmasi WhatsApp  |
  |     / Submit Formulir Konfirmasi                            |
  |                                                             |
  |                                 4. Admin Terima Permintaan -+
  |                                    di Dashboard Admin       |
  |                                                             |
  |                                 5. Admin Verifikasi Mutasi -+
  |                                    & Klik "Aktifkan Paket"  |
  |                                                             |
  +<--- 6. Status Akun User Otomatis Berubah ke Premium <-------+
```

---

## 5. Status Implementation & Documentation

Semua modul simulasi, AI Business Advisor, fitur perbandingan skenario A/B, matriks kapasitas, target harian staf, matriks menu BCG, ketahanan arus kas, dan laporan eksekutif telah **diimplementasikan sepenuhnya dan teruji tanpa error**.

### ✅ Daftar Modul & Fitur yang Aktif (As-Is):
1. **Collapsible Sidebar** (Auto-close default + no-scrollbar + tooltip)
2. **Kalkulator Target Mundur Profit → Klien**
3. **Kalkulator HPP & COGS Jasa**
4. **Titik Impas Usaha (BEP)**
5. **Uji Harga Jual**
6. **Simulasi Bundling & Diskon Promo**
7. **Simulasi Komisi Staf Berjenjang**
8. **Benchmark Industri Jasa Lokal**
9. **Matriks Kapasitas Kursi & Staf Operasional**
10. **Perbandingan Skenario Side-by-Side (A/B Matrix)**
11. **Breakdown Target Harian Staf & Capster**
12. **Matriks Menu Layanan BCG & Margin**
13. **Simulasi Ketahanan Arus Kas & Runway Buffer**
14. **Laporan & Ringkasan Keputusan Eksekutif (Print/Copy Ready)**
15. **Gemini AI Business Advisor & Announcement Generator**
16. **Pengingat Masa Aktif Paket & Renewal WhatsApp 1-Klik**
17. **Role Access Control (`userFree`, `userPremium`, `admin`)**
18. **Alur Pembayaran Manual & Portal Approval Admin**

---

## 6. Spesifikasi Teknis & Lingkungan (*Technical Stack*)

* **Frontend**: React 18, TypeScript, Tailwind CSS v4, Lucide React Icons, Shadcn UI components.
* **Backend**: Node.js, Express.js.
* **Database Layer**: PostgreSQL dengan Drizzle ORM + In-Memory Fallback Engine.
* **Sistem Autentikasi**: Custom Token/Session Auth (Owner & Admin Role Separation).
* **AI Engine**: Gemini 2.5 Flash / 2.0 Flash via `@google/genai` SDK.

---

## 7. Kesimpulan

Dokumen PRD ini mencerminkan status aplikasi **Yastar SaaS saat ini**, termasuk implementasi 6 modul strategi bisnis baru (Kapasitas Kursi & Staf, Perbandingan Skenario A/B, Breakdown Target Staf, Matriks Menu BCG, Ketahanan Arus Kas, dan Laporan Eksekutif Siap Cetak), antarmuka responsive modern, serta kontrol akses 3-role (`userFree`, `userPremium`, `admin`) dengan alur pembayaran manual yang terbukti stabil.
