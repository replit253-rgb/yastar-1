import { jsonb, pgTable, serial, timestamp } from "drizzle-orm/pg-core";

export interface CMSFeatureItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export interface CMSPricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  badge?: string | null;
  description: string;
  features: string[];
  ctaText: string;
  highlighted?: boolean;
}

export interface CMSLandingContent {
  brandName: string;
  waNumber: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroWaCtaText: string;
  featuresTitle: string;
  features: CMSFeatureItem[];
  pricingTitle: string;
  pricingSubtitle: string;
  pricingPlans: CMSPricingPlan[];
  bannerTitle: string;
  bannerSubtitle: string;
  bannerCtaText: string;
  footerCopyright: string;
  footerContactText: string;
}

export const DEFAULT_CMS_LANDING: CMSLandingContent = {
  brandName: "Yastar",
  waNumber: "6285366195381",
  heroBadge: "Kalkulator Bisnis Terbalik",
  heroTitle: "Mulai dari laba yang kamu mau, temukan jalannya.",
  heroSubtitle:
    "Yastar membalik arah kalkulator bisnis: tentukan target laba salon, barbershop, nail studio, atau spa-mu — kami hitung berapa klien yang harus kamu layani untuk mencapainya.",
  heroCtaText: "Masuk & Hitung Sekarang",
  heroWaCtaText: "Tanya via WhatsApp",
  featuresTitle: "Fitur Utama Yastar",
  features: [
    {
      id: "f1",
      icon: "Compass",
      title: "Target Terbalik",
      description:
        "Masukkan target laba bulanan, dapatkan jumlah klien dan tingkat utilisasi yang dibutuhkan — lengkap dengan analisa apakah itu realistis.",
    },
    {
      id: "f2",
      icon: "Sparkles",
      title: "Insight Otomatis",
      description:
        "Sistem insight kami menandai risiko seperti target yang terlalu agresif, margin tipis, atau komisi karyawan yang tidak sehat.",
    },
    {
      id: "f3",
      icon: "TrendingUp",
      title: "Simpan & Bandingkan Skenario",
      description:
        "Simpan beberapa skenario keputusan bisnis — misalnya sebelum menambah karyawan baru — dan bandingkan hasilnya kapan saja.",
    },
  ],
  pricingTitle: "Harga yang Sepadan dengan Keputusannya",
  pricingSubtitle:
    "Bayar sekali untuk akses penuh, tanpa berlangganan bulanan yang tidak natural untuk alat keputusan bisnis. Akun dibuat oleh admin — hubungi kami untuk mulai.",
  pricingPlans: [
    {
      id: "p1",
      name: "Gratis",
      price: "Rp 0",
      period: "",
      badge: null,
      description: "Coba sebelum memutuskan. Cocok untuk eksplorasi awal.",
      features: [
        "2 skenario tersimpan",
        "Kalkulator target terbalik",
        "Insight otomatis",
      ],
      ctaText: "Hubungi Admin",
      highlighted: false,
    },
    {
      id: "p2",
      name: "Starter",
      price: "Rp 99.000",
      period: "/bulan",
      badge: "Populer",
      description: "Untuk owner yang aktif mengevaluasi strategi bisnis.",
      features: [
        "15 skenario tersimpan",
        "Kalkulator target terbalik",
        "Insight otomatis",
        "Export skenario (PDF)",
      ],
      ctaText: "Pesan via WhatsApp",
      highlighted: true,
    },
    {
      id: "p3",
      name: "Professional",
      price: "Rp 199.000",
      period: "/bulan",
      badge: null,
      description:
        "Untuk owner dengan banyak skenario dan kebutuhan analisis mendalam.",
      features: [
        "Skenario tanpa batas",
        "Kalkulator target terbalik",
        "Insight otomatis",
        "Export skenario (PDF)",
        "Akses benchmark industri",
      ],
      ctaText: "Pesan via WhatsApp",
      highlighted: false,
    },
  ],
  bannerTitle: "Dibuat khusus untuk pemilik usaha jasa kecantikan",
  bannerSubtitle:
    "Salon, barbershop, nail studio, dan spa — bukan alat POS harian, tapi teman berpikir saat mengambil keputusan bisnis besar.",
  bannerCtaText: "Hubungi via WhatsApp",
  footerCopyright: "© 2026 Yastar. Semua hak dilindungi.",
  footerContactText: "Hubungi: 0853-6619-5381",
};

export const cmsTable = pgTable("cms_landing", {
  id: serial("id").primaryKey(),
  content: jsonb("content").$type<CMSLandingContent>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
