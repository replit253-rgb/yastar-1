import { useState } from 'react';
import {
  ShieldCheck,
  UserCheck,
  Crown,
  Lock,
  Unlock,
  Sliders,
  Save,
  CheckCircle2,
  Users,
  Search,
  Check,
  X,
  RotateCcw,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  useListAdminAccounts,
  useUpdateAdminAccount,
  useGetAdminAccount,
} from '@workspace/api-client-react';

export interface ModuleAccessItem {
  id: string;
  name: string;
  category: 'Simulasi Utama' | 'Fitur Operasional' | 'Analisis & Keuangan' | 'Sistem & Laporan';
  description: string;
}

export const ALL_APP_MODULES: ModuleAccessItem[] = [
  {
    id: 'target_mundur',
    name: 'Target Profit → Klien',
    category: 'Simulasi Utama',
    description: 'Menghitung jumlah pelanggan yang diperlukan untuk mencapai target laba.',
  },
  {
    id: 'hpp',
    name: 'Kalkulator HPP (COGS)',
    category: 'Simulasi Utama',
    description: 'Hitung HPP per paket layanan & resep produk.',
  },
  {
    id: 'bep_usaha',
    name: 'Titik Impas (BEP)',
    category: 'Simulasi Utama',
    description: 'Simulasi volume transaksi minimum untuk menutup biaya operasional.',
  },
  {
    id: 'harga_jual',
    name: 'Uji Harga Jual & Diskon',
    category: 'Fitur Operasional',
    description: 'Simulasi batas diskon aman dan margin laba kotor.',
  },
  {
    id: 'bundling',
    name: 'Bundling Paket Promo',
    category: 'Fitur Operasional',
    description: 'Perancangan promo hemat gabungan beberapa layanan.',
  },
  {
    id: 'komisi',
    name: 'Komisi Staf Berjenjang',
    category: 'Fitur Operasional',
    description: 'Kalkulasi insentif & komisi bertingkat untuk karyawan.',
  },
  {
    id: 'target_staf',
    name: 'Target Harian Staf',
    category: 'Fitur Operasional',
    description: 'Penetapan kuota melayani klien harian per karyawan.',
  },
  {
    id: 'kapasitas_kursi',
    name: 'Kapasitas Kursi & Utilisasi',
    category: 'Fitur Operasional',
    description: 'Simulasi jam operasional dan batas fisik kapasitas tempat duduk.',
  },
  {
    id: 'matriks_menu',
    name: 'Matriks Menu & Margin (BCG)',
    category: 'Fitur Operasional',
    description: 'Kategorisasi layanan ke Star, Cash Cow, & Dog berdasarkan margin kotor.',
  },
  {
    id: 'ketahanan_kas',
    name: 'Ketahanan Arus Kas & Crisis',
    category: 'Analisis & Keuangan',
    description: 'Uji daya tahan runway uang kas saat penurunan omset drastis.',
  },
  {
    id: 'pajak',
    name: 'Estimasi Pajak UMKM',
    category: 'Analisis & Keuangan',
    description: 'Perhitungan estimasi PPh Final 0.5% UMKM.',
  },
  {
    id: 'benchmark',
    name: 'Benchmark Industri',
    category: 'Analisis & Keuangan',
    description: 'Perbandingan rasio keuangan dengan standar bisnis salon/barbershop.',
  },
  {
    id: 'ai_advisor',
    name: 'AI Business Advisor',
    category: 'Analisis & Keuangan',
    description: 'Konsultasi strategi bisnis & copywriting otomatis berbasis AI.',
  },
  {
    id: 'ekspansi',
    name: 'Kelayakan Ekspansi Outlet',
    category: 'Analisis & Keuangan',
    description: 'Analisis Payback Period & ROI untuk pembukaan cabang baru.',
  },
  {
    id: 'pinjaman',
    name: 'Simulasi Pinjaman Bank',
    category: 'Analisis & Keuangan',
    description: 'Perhitungan skema angsuran modal kerja.',
  },
  {
    id: 'komparasi_skenario',
    name: 'Komparasi Skenario A/B',
    category: 'Sistem & Laporan',
    description: 'Perbandingan berdampingan antar skenario simulasi.',
  },
  {
    id: 'laporan_eksekutif',
    name: 'Laporan Eksekutif Business',
    category: 'Sistem & Laporan',
    description: 'Ringkasan laporan siap cetak & kirim via WhatsApp.',
  },
  {
    id: 'skenario',
    name: 'Simpan & Kelola Skenario',
    category: 'Sistem & Laporan',
    description: 'Fitur menyimpan simulasi untuk dibuka kembali.',
  },
  {
    id: 'export_data',
    name: 'Ekspor PDF & Excel',
    category: 'Sistem & Laporan',
    description: 'Fitur cetak dan unduh berkas laporan hasil simulasi.',
  },
];

export interface RoleDefinition {
  id: 'user_gratis' | 'user_berbayar' | 'user_admin';
  name: string;
  badge: string;
  description: string;
  color: string;
  defaultAllowed: Record<string, boolean>;
}

const DEFAULT_MAIN_ROLES: RoleDefinition[] = [
  {
    id: 'user_gratis',
    name: 'User Gratis (Free)',
    badge: 'Paket Gratis',
    description: 'Akses terbatas untuk simulasi dasar seperti Target Profit & Kalkulator HPP.',
    color: 'bg-slate-500/10 text-slate-700 border-slate-200 dark:bg-slate-900/40 dark:text-slate-400 dark:border-slate-800',
    defaultAllowed: {
      target_mundur: true,
      hpp: true,
      bep_usaha: false,
      harga_jual: false,
      bundling: false,
      komisi: false,
      pajak: false,
      benchmark: false,
      ai_advisor: false,
      ekspansi: false,
      pinjaman: false,
      skenario: true,
      export_data: false,
    },
  },
  {
    id: 'user_berbayar',
    name: 'User Berbayar (Pro / Subscriber)',
    badge: 'Berlangganan',
    description: 'Akses penuh ke seluruh modul operasional, finansial, AI Advisor, dan Ekspor.',
    color: 'bg-indigo-500/10 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800',
    defaultAllowed: ALL_APP_MODULES.reduce((acc, m) => ({ ...acc, [m.id]: true }), {}),
  },
  {
    id: 'user_admin',
    name: 'User Admin (System Administrator)',
    badge: 'Administrator',
    description: 'Pengelola sistem dengan wewenang penuh termasuk Manajemen Akun & CMS.',
    color: 'bg-emerald-500/10 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800',
    defaultAllowed: ALL_APP_MODULES.reduce((acc, m) => ({ ...acc, [m.id]: true }), {}),
  },
];

const STORAGE_KEY = 'yastar_roles_config_v2';

export default function AdminRolesPage() {
  const { toast } = useToast();

  // Load saved 3 roles config
  const [roleConfigs, setRoleConfigs] = useState<RoleDefinition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_MAIN_ROLES;
  });

  const [activeRoleTab, setActiveRoleTab] = useState<'user_gratis' | 'user_berbayar' | 'user_admin'>('user_gratis');
  const [hasRoleChanges, setHasRoleChanges] = useState(false);

  // Per account override state
  const [accountSearch, setAccountSearch] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [customModuleAccess, setCustomModuleAccess] = useState<Record<string, boolean>>({});

  const { data: accountsList, refetch: refetchAccounts } = useListAdminAccounts({
    search: accountSearch || undefined,
  });

  const { data: activeAccountDetail, refetch: refetchAccountDetail } = useGetAdminAccount(
    selectedAccountId!,
    {
      query: {
        enabled: selectedAccountId !== null && selectedAccountId > 0,
      },
    }
  );

  const updateAccount = useUpdateAdminAccount({
    mutation: {
      onSuccess: () => {
        toast({
          title: 'Akses Akun Diperbarui',
          description: 'Hak akses modul khusus untuk akun ini telah disimpan ke database.',
        });
        refetchAccounts();
        if (selectedAccountId) refetchAccountDetail();
      },
      onError: (err: any) => {
        toast({
          title: 'Gagal Menyimpan',
          description: err?.message || 'Terjadi kesalahan saat memperbarui akun.',
          variant: 'destructive',
        });
      },
    },
  });

  const currentRoleConfig = roleConfigs.find((r) => r.id === activeRoleTab) || roleConfigs[0];

  function toggleRoleModule(moduleId: string, value: boolean) {
    setRoleConfigs((prev) =>
      prev.map((r) => {
        if (r.id === activeRoleTab) {
          return {
            ...r,
            defaultAllowed: {
              ...r.defaultAllowed,
              [moduleId]: value,
            },
          };
        }
        return r;
      })
    );
    setHasRoleChanges(true);
  }

  function handleEnableAllRoleModules() {
    const allOn = ALL_APP_MODULES.reduce((acc, m) => ({ ...acc, [m.id]: true }), {});
    setRoleConfigs((prev) =>
      prev.map((r) => (r.id === activeRoleTab ? { ...r, defaultAllowed: allOn } : r))
    );
    setHasRoleChanges(true);
    toast({
      title: 'Semua Modul Diaktifkan',
      description: `Seluruh modul diizinkan untuk ${currentRoleConfig.name}.`,
    });
  }

  function handleDisableAllRoleModules() {
    const allOff = ALL_APP_MODULES.reduce((acc, m) => ({ ...acc, [m.id]: false }), {});
    setRoleConfigs((prev) =>
      prev.map((r) => (r.id === activeRoleTab ? { ...r, defaultAllowed: allOff } : r))
    );
    setHasRoleChanges(true);
    toast({
      title: 'Semua Modul Dinonaktifkan',
      description: `Seluruh modul dibatasi untuk ${currentRoleConfig.name}.`,
    });
  }

  function handleSaveRoleConfigs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(roleConfigs));
      setHasRoleChanges(false);
      toast({
        title: 'Pengaturan Role Disimpan',
        description: 'Matriks akses 3 role utama berhasil diperbarui.',
      });
    } catch {
      toast({
        title: 'Gagal Menyimpan',
        description: 'Terjadi kesalahan lokal.',
        variant: 'destructive',
      });
    }
  }

  function handleSelectAccount(acc: any) {
    setSelectedAccountId(acc.id);
    if (acc.moduleAccess && typeof acc.moduleAccess === 'object') {
      setCustomModuleAccess(acc.moduleAccess);
    } else {
      // Fallback default based on tier
      const isPaid = acc.tier === 'pro' || acc.tier === 'starter';
      const roleRef = roleConfigs.find((r) => r.id === (isPaid ? 'user_berbayar' : 'user_gratis'));
      setCustomModuleAccess(roleRef?.defaultAllowed || {});
    }
  }

  function toggleAccountModule(moduleId: string, value: boolean) {
    setCustomModuleAccess((prev) => ({
      ...prev,
      [moduleId]: value,
    }));
  }

  function handleSaveAccountAccess() {
    if (!selectedAccountId) return;
    updateAccount.mutate({
      id: selectedAccountId,
      data: {
        moduleAccess: customModuleAccess,
      },
    });
  }

  function handleApplyRoleDefaultsToAccount(roleId: 'user_gratis' | 'user_berbayar' | 'user_admin') {
    const roleRef = roleConfigs.find((r) => r.id === roleId);
    if (roleRef) {
      setCustomModuleAccess({ ...roleRef.defaultAllowed });
      toast({
        title: 'Template Role Diterapkan',
        description: `Menggunakan konfigurasi modul dari role "${roleRef.name}". Klik simpan untuk menerapkan.`,
      });
    }
  }

  const categories = [
    'Simulasi Utama',
    'Fitur Operasional',
    'Analisis & Keuangan',
    'Sistem & Laporan',
  ] as const;

  const currentRoleAllowedCount = Object.values(currentRoleConfig.defaultAllowed).filter(Boolean).length;

  return (
    <div className="px-3 sm:px-6 py-5 max-w-[1600px] w-full mx-auto space-y-6" data-testid="page-admin-roles">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Kelola Akses Modul & Role</h1>
            <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
              3 Role Utama + Akses Per Akun
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Konfigurasikan modul halaman yang dapat diakses oleh <strong>User Gratis</strong>, <strong>User Berbayar</strong>, dan <strong>User Admin</strong>, atau atur hak akses khusus untuk akun terdaftar tertentu.
          </p>
        </div>
      </div>

      <Tabs defaultValue="roles" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="roles" className="flex items-center gap-2">
            <Sliders className="h-4 w-4" />
            1. Pengaturan 3 Role Utama
          </TabsTrigger>
          <TabsTrigger value="accounts" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            2. Kelola Akses Akun Terdaftar
          </TabsTrigger>
          <TabsTrigger value="matrix" className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            Matriks Ringkasan
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: 3 MAIN ROLES CONFIG */}
        <TabsContent value="roles" className="space-y-6">
          {/* Role selector cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roleConfigs.map((r) => {
              const active = r.id === activeRoleTab;
              const count = Object.values(r.defaultAllowed).filter(Boolean).length;
              return (
                <button
                  key={r.id}
                  onClick={() => setActiveRoleTab(r.id)}
                  className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                    active
                      ? 'border-primary bg-primary/5 ring-1 ring-primary shadow-xs'
                      : 'border-border bg-card hover:bg-accent/40'
                  }`}
                  data-testid={`card-role-select-${r.id}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-xs px-2.5 py-1 rounded-md font-bold border ${r.color}`}>
                        {r.badge}
                      </span>
                      {active && <CheckCircle2 className="h-5 w-5 text-primary" />}
                    </div>
                    <h3 className="font-bold text-base text-foreground mt-1">{r.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {r.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Modul Aktif:</span>
                    <span className="font-bold text-foreground">
                      {count} / {ALL_APP_MODULES.length} Modul
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Role Module Switcher */}
          <Card className="border-border shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg font-bold">
                      Pengaturan Modul: {currentRoleConfig.name}
                    </CardTitle>
                    <Badge variant="outline" className={currentRoleConfig.color}>
                      {currentRoleConfig.badge}
                    </Badge>
                  </div>
                  <CardDescription className="mt-1">
                    Atur modul mana saja yang boleh dibuka oleh pengguna dengan role ini.
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handleEnableAllRoleModules} className="text-xs">
                    <Unlock className="h-3.5 w-3.5 mr-1" />
                    Izinkan Semua
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleDisableAllRoleModules} className="text-xs text-muted-foreground">
                    <Lock className="h-3.5 w-3.5 mr-1" />
                    Kunci Semua
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveRoleConfigs}
                    disabled={!hasRoleChanges}
                    className="gap-1.5"
                    data-testid="button-save-role-configs"
                  >
                    <Save className="h-4 w-4" />
                    Simpan Perubahan Role
                  </Button>
                </div>
              </div>

              <div className="mt-4 bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${(currentRoleAllowedCount / ALL_APP_MODULES.length) * 100}%` }}
                />
              </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-2">
              {categories.map((cat) => {
                const moduleList = ALL_APP_MODULES.filter((m) => m.category === cat);
                return (
                  <div key={cat} className="space-y-3">
                    <div className="flex items-center gap-2 border-b border-border pb-1.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {cat}
                      </h3>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        {moduleList.length} Modul
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {moduleList.map((m) => {
                        const isAllowed = !!currentRoleConfig.defaultAllowed[m.id];
                        return (
                          <div
                            key={m.id}
                            className={`p-3.5 rounded-lg border transition-colors flex flex-col justify-between ${
                              isAllowed
                                ? 'bg-card border-border hover:border-primary/40'
                                : 'bg-muted/30 border-border/60 opacity-80'
                            }`}
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-sm leading-tight text-foreground">
                                  {m.name}
                                </span>
                                <Switch
                                  checked={isAllowed}
                                  onCheckedChange={(val) => toggleRoleModule(m.id, val)}
                                  data-testid={`switch-role-module-${m.id}`}
                                />
                              </div>
                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {m.description}
                              </p>
                            </div>

                            <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between text-[11px]">
                              <span className="text-muted-foreground">Status Akses:</span>
                              <Badge
                                variant={isAllowed ? 'default' : 'outline'}
                                className={`text-[10px] px-2 ${
                                  isAllowed
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {isAllowed ? 'Aktif / Diizinkan' : 'Terkunci'}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: SPECIFIC REGISTERED ACCOUNT OVERRIDES */}
        <TabsContent value="accounts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Account List */}
            <Card className="lg:col-span-5 border-border shadow-xs flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Pilih Akun Terdaftar
                </CardTitle>
                <CardDescription className="text-xs">
                  Cari dan pilih akun pengguna terdaftar untuk menyesuaikan izin modul secara individual.
                </CardDescription>

                <div className="relative mt-2">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari email atau nama bisnis..."
                    className="pl-8 text-xs h-9"
                    value={accountSearch}
                    onChange={(e) => setAccountSearch(e.target.value)}
                  />
                </div>
              </CardHeader>

              <CardContent className="p-0 flex-1 overflow-y-auto max-h-[500px]">
                {!accountsList || accountsList.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    Tidak ada akun ditemukan.
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {accountsList.map((acc: any) => {
                      const isSelected = selectedAccountId === acc.id;
                      const isPaid = acc.tier === 'pro' || acc.tier === 'starter';
                      return (
                        <button
                          key={acc.id}
                          onClick={() => handleSelectAccount(acc)}
                          className={`w-full text-left p-3.5 transition-colors flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-primary/10 border-l-4 border-l-primary'
                              : 'hover:bg-accent/50'
                          }`}
                          data-testid={`account-row-${acc.id}`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="font-semibold text-xs text-foreground truncate">
                              {acc.email}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {acc.businessName || 'Tanpa Nama Bisnis'}
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <Badge
                              variant="outline"
                              className={`text-[10px] px-1.5 uppercase ${
                                isPaid
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900/40 dark:text-slate-300'
                              }`}
                            >
                              {isPaid ? 'User Berbayar' : 'User Gratis'}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground">
                              {acc.scenarioCount || 0} Skenario
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Right Column: Module Override Matrix for Selected Account */}
            <Card className="lg:col-span-7 border-border shadow-xs">
              <CardHeader className="pb-4">
                {selectedAccountId === null ? (
                  <div className="py-12 text-center text-muted-foreground space-y-2">
                    <Users className="h-10 w-10 mx-auto text-muted-foreground/40" />
                    <p className="text-sm font-medium">Pilih salah satu akun di panel kiri</p>
                    <p className="text-xs">
                      Anda dapat mengubah izin modul secara khusus untuk pengguna tersebut.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-base font-bold">
                            Izin Khusus: {activeAccountDetail?.email || 'Memuat...'}
                          </CardTitle>
                          <Badge
                            variant="outline"
                            className="text-[10px] uppercase bg-primary/10 text-primary border-primary/20"
                          >
                            Tier: {activeAccountDetail?.tier || 'free'}
                          </Badge>
                        </div>
                        <CardDescription className="text-xs mt-1">
                          Bisnis: {activeAccountDetail?.businessName || 'Tanpa Nama'}
                        </CardDescription>
                      </div>

                      <Button
                        size="sm"
                        onClick={handleSaveAccountAccess}
                        disabled={updateAccount.isPending}
                        className="gap-1.5"
                        data-testid="button-save-account-access"
                      >
                        <Save className="h-4 w-4" />
                        {updateAccount.isPending ? 'Menyimpan...' : 'Simpan Akses Akun'}
                      </Button>
                    </div>

                    {/* Quick Template buttons */}
                    <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground font-medium">
                        Terapkan Standar Role:
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-7"
                        onClick={() => handleApplyRoleDefaultsToAccount('user_gratis')}
                      >
                        Set Standar User Gratis
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-7"
                        onClick={() => handleApplyRoleDefaultsToAccount('user_berbayar')}
                      >
                        Set Standar User Berbayar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-7"
                        onClick={() => handleApplyRoleDefaultsToAccount('user_admin')}
                      >
                        Set Akses Penuh (Admin)
                      </Button>
                    </div>
                  </>
                )}
              </CardHeader>

              {selectedAccountId !== null && (
                <CardContent className="space-y-4 max-h-[550px] overflow-y-auto">
                  {ALL_APP_MODULES.map((m) => {
                    const isAllowed = !!customModuleAccess[m.id];
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-accent/30"
                      >
                        <div className="space-y-0.5 pr-4">
                          <div className="text-xs font-semibold text-foreground">{m.name}</div>
                          <div className="text-[11px] text-muted-foreground">{m.description}</div>
                        </div>

                        <Switch
                          checked={isAllowed}
                          onCheckedChange={(val) => toggleAccountModule(m.id, val)}
                          data-testid={`switch-account-module-${m.id}`}
                        />
                      </div>
                    );
                  })}
                </CardContent>
              )}
            </Card>
          </div>
        </TabsContent>

        {/* TAB 3: MATRIX COMPARISON */}
        <TabsContent value="matrix">
          <Card className="border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Matriks Perbandingan Akses Modul
              </CardTitle>
              <CardDescription>
                Tabel perbandingan ketersediaan modul untuk masing-masing dari 3 role utama.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="w-[280px]">Modul & Fitur Aplikasi</TableHead>
                    <TableHead className="w-[140px]">Kategori</TableHead>
                    {roleConfigs.map((r) => (
                      <TableHead key={r.id} className="text-center min-w-[150px]">
                        <div className="font-bold text-xs text-foreground">{r.name}</div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ALL_APP_MODULES.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium text-xs">
                        <div className="text-foreground font-semibold">{m.name}</div>
                        <div className="text-[11px] text-muted-foreground">{m.description}</div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <Badge variant="secondary" className="text-[10px]">
                          {m.category}
                        </Badge>
                      </TableCell>
                      {roleConfigs.map((r) => {
                        const allowed = !!r.defaultAllowed[m.id];
                        return (
                          <TableCell key={r.id} className="text-center">
                            {allowed ? (
                              <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 text-[11px]">
                                <Check className="h-3 w-3 mr-1" />
                                Diizinkan
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-muted-foreground/60 text-[11px]">
                                <X className="h-3 w-3 mr-1 text-muted-foreground/40" />
                                Diblokir
                              </Badge>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
