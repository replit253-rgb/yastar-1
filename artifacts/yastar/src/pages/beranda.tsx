import { useLocation } from 'wouter';
import {
  Calculator,
  BarChart2,
  TrendingUp,
  Tag,
  Receipt,
  Building2,
  CreditCard,
  Lock,
  ArrowRight,
  Layers,
  Package,
  Award,
  Users,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Account } from '@workspace/api-client-react';
import { TIER_LABELS } from '@/lib/format';
import { RenewalBanner } from '@/components/renewal-banner';
import { isModuleAllowed } from '@/components/portal-layout';

interface ModuleCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  accessKey: string;
}

const MODULE_CARDS: ModuleCard[] = [
  {
    id: 'target-mundur',
    title: 'Target Profit → Klien',
    description: 'Masukkan target laba, hitung mundur berapa klien yang dibutuhkan dan apakah realistis.',
    icon: <Calculator className="h-5 w-5" />,
    accessKey: 'target_mundur',
  },
  {
    id: 'hpp',
    title: 'Hitung HPP',
    description: 'Hitung Harga Pokok Produksi per unit atau per sesi beserta analisis margin.',
    icon: <BarChart2 className="h-5 w-5" />,
    accessKey: 'hpp',
  },
  {
    id: 'bep-usaha',
    title: 'Titik Impas Usaha',
    description: 'Hitung berapa unit/sesi per bulan yang harus terjual agar usaha tidak merugi.',
    icon: <TrendingUp className="h-5 w-5" />,
    accessKey: 'bep_usaha',
  },
  {
    id: 'harga-jual',
    title: 'Uji Harga Jual & Margin',
    description: 'Hitung harga jual dari target margin/markup, atau periksa margin aktual.',
    icon: <Tag className="h-5 w-5" />,
    accessKey: 'harga_jual',
  },
  {
    id: 'bundling',
    title: 'Bundling & Diskon Promo',
    description: 'Hitung kelayakan paket combo, harga promo, sisa margin, dan target unit terjual.',
    icon: <Package className="h-5 w-5" />,
    accessKey: 'bundling',
  },
  {
    id: 'komisi',
    title: 'Komisi Staf Berjenjang',
    icon: <Users className="h-5 w-5" />,
    description: 'Simulasikan komisi bertingkat berdasarkan target jumlah klien untuk memotivasi staf.',
    accessKey: 'komisi',
  },
  {
    id: 'benchmark',
    title: 'Benchmark Industri Jasa',
    description: 'Bandingkan margin dan rasio gaji usaha Anda dengan rata-rata industri di Indonesia.',
    icon: <Award className="h-5 w-5" />,
    accessKey: 'benchmark',
  },
  {
    id: 'ai-advisor',
    title: 'AI Business Advisor (Gemini AI)',
    description: 'Analisis naratif cerdas, saran strategis, dan draf promosi WhatsApp & IG otomatis.',
    icon: <Sparkles className="h-5 w-5 text-primary" />,
    accessKey: 'ai_advisor',
  },
  {
    id: 'pajak',
    title: 'Estimasi Pajak UMKM',
    description: 'Estimasi PPh Final 0,5% atau PPh Pasal 17 berdasarkan omzet dan biaya bulanan.',
    icon: <Receipt className="h-5 w-5" />,
    accessKey: 'pajak',
  },
  {
    id: 'ekspansi',
    title: 'Kelayakan Cabang Baru',
    description: 'Hitung proyeksi payback period dan ROI sebelum memutuskan buka cabang baru.',
    icon: <Building2 className="h-5 w-5" />,
    accessKey: 'ekspansi',
  },
  {
    id: 'pinjaman',
    title: 'Simulasi Pinjaman Modal',
    description: 'Simulasikan cicilan, total bunga, dan dampak pinjaman ke profit usaha.',
    icon: <CreditCard className="h-5 w-5" />,
    accessKey: 'pinjaman',
  },
];

interface BerandaPageProps {
  account?: Account;
}

export default function BerandaPage({ account }: BerandaPageProps) {
  const [, navigate] = useLocation();

  const isFreeUser = account ? account.tier === 'free' : false;

  const scenarioUsage = account
    ? account.scenarioLimit === null
      ? `${account.scenarioCount} skenario tersimpan`
      : `${account.scenarioCount} dari ${account.scenarioLimit} skenario tersimpan`
    : null;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Selamat datang
          {account?.businessName ? `, ${account.businessName}` : ''}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Pilih simulasi bisnis yang ingin kamu jalankan hari ini.
        </p>
      </div>

      {account && <RenewalBanner account={account} />}

      {/* Stats strip */}
      {account && (
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5">
            <span className="text-xs text-muted-foreground">Status Role/Paket</span>
            <Badge
              variant="outline"
              className={`font-semibold ${
                isFreeUser
                  ? 'bg-slate-500/10 text-slate-700 border-slate-200 dark:bg-slate-900/40 dark:text-slate-300'
                  : 'bg-indigo-500/10 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300'
              }`}
            >
              {TIER_LABELS[account.tier]}
            </Badge>
          </div>
          {scenarioUsage && (
            <button
              onClick={() => navigate('/user-portal/skenario')}
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 hover:bg-accent transition-colors"
            >
              <Layers className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{scenarioUsage}</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground ml-1" />
            </button>
          )}
        </div>
      )}

      {/* Module grid */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Simulasi Bisnis
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULE_CARDS.map((card) => {
            const accessible = isModuleAllowed(card.id, account);
            const cardBadge = isFreeUser && !accessible ? 'Pro' : undefined;

            return (
              <Card
                key={card.id}
                className={`group relative transition-all duration-200 ${
                  accessible
                    ? 'cursor-pointer hover:shadow-md hover:border-primary/40'
                    : 'opacity-65 cursor-not-allowed bg-muted/20'
                }`}
                onClick={() => accessible && navigate(`/user-portal/${card.id}`)}
                data-testid={`module-card-${card.id}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`p-2 rounded-lg ${
                        accessible ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {accessible ? card.icon : <Lock className="h-5 w-5" />}
                    </div>
                    {cardBadge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/50">
                        {cardBadge}
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-sm font-semibold mt-2 leading-snug">
                    {card.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-xs leading-relaxed">
                    {card.description}
                  </CardDescription>
                  {!accessible && (
                    <p className="text-[11px] text-muted-foreground mt-3 font-medium">
                      Upgrade ke User Berbayar untuk mengakses →
                    </p>
                  )}
                  {accessible && (
                    <div className="mt-3 flex items-center text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      Buka simulasi <ArrowRight className="h-3 w-3 ml-1" />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Upgrade CTA for free users */}
      {isFreeUser && (
        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-bold text-sm text-foreground">Buka Semua Fitur & Simulasi Bisnis</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Upgrade ke Paket <strong>User Berbayar</strong> untuk mendapatkan akses penuh ke Titik Impas (BEP), Uji Harga Jual, Bundling Promo, Komisi Staf, Benchmark Industri, AI Advisor, dan Ekspor Laporan.
            </p>
          </div>
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white shrink-0" asChild>
            <a
              href="https://wa.me/?text=Halo%2C%20saya%20ingin%20upgrade%20ke%20User%20Berbayar%20Yastar"
              target="_blank"
              rel="noopener noreferrer"
            >
              Upgrade Ke User Berbayar
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
