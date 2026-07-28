# Product Requirement Document (PRD) - Yastar Micro SaaS

## 1. Ikhtisar Produk (Product Overview)
**Yastar** adalah platform Micro SaaS finansial dan kalkulator simulasi bisnis yang dirancang khusus untuk pemilik usaha Salon, Barbershop, Klinik Kecantikan, serta UMKM Jasa/Retail. Platform ini membantu pengusaha menghitung target profit, HPP (COGS), titik impas (BEP), struktur komisi staf, skema bundling promo, hingga analisis kelayakan ekspansi outlet.

---

## 2. Sistem Role & Hak Akses (3 Primary Roles)
Sistem menerapkan struktur **3 Role Utama** secara terintegrasi di seluruh modul, halaman, dan navigasi:

| Role | Label Status | Cakupan Akses | Perilaku UI |
| :--- | :--- | :--- | :--- |
| **User Gratis** | `User Gratis (Free)` | Terbatas pada modul dasar (*Target Profit → Klien*, *Kalkulator HPP*, dan *Skenario*). | Modul yang terkunci menampilkan indikator visual badge **"Pro"** dan prompt insentif upgrade. |
| **User Berbayar** | `User Berbayar (Pro / Subscriber)` | Akses penuh tanpa batas ke **13 modul simulasi operasional, analisis finansial, dan ekspor data**. | Semua label/badge kunci ("Starter/Pro") disembunyikan. UI bersih dan fokus pada eksekusi kalkulasi. |
| **User Admin** | `User Admin (System Administrator)` | Wewenang penuh pengelola sistem (Dashboard, Manajemen Akun, CMS Landing Page, dan Matriks Role). | Memiliki hak untuk mengatur *default allowed modules* pada 3 role utama dan override akses per-akun terdaftar. |

---

## 3. Struktur Modul & Fitur Utama (13 Application Modules)

### A. Simulasi Utama
1. **Target Profit → Klien (`target_mundur`)**: Kalkulasi jumlah pelanggan dan transaksi bulanan yang diperlukan untuk mencapai target laba bersih tertentu.
2. **Kalkulator HPP / COGS (`hpp`)**: Perhitungan HPP per paket layanan, resep produk chemical/perawatan, dan margin kotor.
3. **Titik Impas / BEP Usaha (`bep_usaha`)**: Simulasi volume transaksi minimum untuk menutup biaya operasional tetap (*Fixed Cost*) dan variabel (*Variable Cost*).

### B. Fitur Operasional
4. **Uji Harga Jual & Margin (`harga_jual`)**: Pengujian batas aman diskon, persentase markup, dan perbandingan margin kotor.
5. **Bundling Paket Promo (`bundling`)**: Perancangan paket hemat gabungan beberapa layanan untuk meningkatkan *Average Basket Value*.
6. **Komisi Staf Berjenjang (`komisi`)**: Kalkulasi insentif dan komisi bertingkat berdasarkan omzet/unit jasa karyawan.

### C. Analisis & Keuangan
7. **Benchmark Industri (`benchmark`)**: Perbandingan rasio keuangan bisnis pengguna dengan standar rata-rata industri salon/barbershop di Indonesia.
8. **AI Business Advisor (`ai_advisor`)**: Analisis naratif strategi bisnis otomatis dan penyusun draf promosi WhatsApp / Social Media.
9. **Estimasi Pajak UMKM (`pajak`)**: Perhitungan estimasi PPh Final 0,5% UMKM atau PPh Pasal 17 berbasis omzet bulanan.
10. **Kelayakan Ekspansi Outlet (`ekspansi`)**: Analisis *Payback Period*, *Internal Rate of Return* (IRR), dan *ROI* untuk pembukaan cabang baru.
11. **Simulasi Pinjaman Bank (`pinjaman`)**: Perhitungan skema angsuran modal kerja, proyeksi bunga, dan rasio kemampuan bayar (DSCR).

### D. Sistem & Laporan
12. **Simpan & Kelola Skenario (`skenario`)**: Fitur menyimpan hasil simulasi ke database untuk dibuka dan dibanding kembali di masa mendatang. Termasuk tab **Bandingkan Side-by-Side (Skenario A vs Skenario B)** untuk analisis komparatif antar skenario bisnis.
13. **Ekspor Berkas (`export_data`)**: Ekspor hasil kalkulasi ke format PDF dan Excel spreadsheet.

---

## 4. Panel Administrasi Sistem (Admin Portal - `/admin`)

Layout Admin Portal dirancang secara modern dengan sidebar collapsible yang selaras dengan User Portal (`/user-portal`):
* **Desktop Sidebar Collapsible**: Dapat di-expand/collapse dengan tombol toggle serta persitensi preferensi lokal.
* **Mobile Responsive Drawer**: Navigasi drawer melayang untuk perangkat layar kecil.
* **Fitur Utama Admin**:
  1. **Dashboard Overview (`/admin/dashboard`)**: Menampilkan statistik ringkasan Total Akun Terdaftar, Jumlah User Berbayar, Jumlah User Gratis, serta metrik aktivitas simulasi.
  2. **Manajemen Akun (`/admin/akun`)**: Pencarian, pembuatan akun baru, pengubahan role (User Gratis vs User Berbayar), reset password, dan status langganan.
  3. **Akses Role & Modul (`/admin/roles`)**:
     * Konfigurasi matriks *default allowed modules* untuk 3 role utama.
     * Fitur override hak akses modul khusus per-akun terdaftar.
     * Tabel matriks ringkasan perbandingan ketersediaan modul.
  4. **CMS Landing Page (`/admin/cms`)**: Pengelolaan konten visual landing page (Hero text, CTA, testimoni pengguna, dan FAQ).

---

## 5. Komponen Antarmuka & UX (UI/UX Guidelines)
* **Warna Neutral & Aksyen**: Menggunakan tema netral modern dengan aksen emerald/indigo yang nyaman untuk mata pengusaha.
* **Standardisasi Badge Tier**: Badge `Starter+` telah dihapus. Sistem secara konsisten menggunakan skema 2 tingkat keanggotaan pengguna (**User Gratis** dan **User Berbayar**), plus **User Admin** untuk pengelola.
* **Indikator Kunci Modul**: Pada akun User Gratis, modul yang memerlukan upgrade ditandai dengan ikon gembok dan badge "Pro". Bagi akun User Berbayar, seluruh badge kunci disembunyikan.

---

## 6. Spesifikasi Teknikal & Arsitektur Kode
* **Frontend Framework**: React 18 (Vite build system) + TypeScript.
* **Routing**: `wouter` lightweight client-side router.
* **UI Components**: Shadcn UI + Tailwind CSS + Lucide Icons.
* **State & API**: React Query (`@tanstack/react-query`) terintegrasi dengan REST API Client (`@workspace/api-client-react`).
* **Storage**: Persistent cloud database backend + LocalStorage untuk preferensi tampilan UI.

---

## 7. Status Kompilasi & Verifikasi Sistem
* Seluruh file TypeScript dan skrip kompilasi `compile_applet` telah terverifikasi **BUILD SUCCEEDED** tanpa error atau peringatan tipe.

---

## 8. Peta Pengembangan Lanjutan (Product Roadmap)

| No | Modul / Fitur | Status Implementasi | Deskripsi & Cakupan |
| :--- | :--- | :--- | :--- |
| **1** | **Perbandingan Skenario Side-by-Side (A vs B)** | **SELESAI (Completed)** | Fitur komparasi 2 skenario simulasi secara berdampingan dengan penandaan selisih parameter & kesimpulan strategis di `ScenariosPage`. |
| **2** | **Kalkulator Break-Even Point Per Karyawan / Stylist** | **SELESAI (Completed)** | Simulasi beban gaji, alokasi overhead stasiun, komisi, dan target omset/klien minimal per individu staf untuk menutupi biaya tenaga kerja di `KomisiCalculatorPage`. |
| **3** | **Template Skenario Bawaan per Industri (Salon, Barbershop, Clinic, Spa, Retail)** | **SELESAI (Completed)** | Widget `IndustryTemplatePicker` interaktif di modul Kalkulator Target & HPP dengan preset parameter (gaji, biaya tetap, harga jasa, dan resep bahan HPP) untuk Barbershop, Salon, Klinik Aesthetic, Spa/Nails, dan Retail. |
| **4** | **Fitur Ekspor / Cetak Laporan PDF Professional** | *Menunggu Tahap Selanjutnya* | Cetak rangkuman simulasi dan proposal studi kelayakan dalam bentuk dokumen PDF siap cetak. |
| **5** | **Analisis Sensitivitas & Stress Testing (Skenario Worst/Best Case)** | *Menunggu Tahap Selanjutnya* | Simulasi penurunan omzet 10%-30% atau kenaikan biaya bahan untuk menguji ketahanan bisnis. |
| **6** | **Kalkulator Cashflow & Run-Rate Projections** | *Menunggu Tahap Selanjutnya* | Proyeksi posisi kas 6-12 bulan ke depan berdasarkan simulasi operasional & target laba. |
| **7** | **Interactive Business Health Checklist / Scoring System** | *Menunggu Tahap Selanjutnya* | Penilaian skor kesehatan bisnis (1-100) berdasarkan rasio HPP, Margin, Overhead, dan Utilisasi. |

