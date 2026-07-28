import { useState } from 'react';
import { Users, Plus, Save, Trash2, Calculator, ArrowUpRight, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CurrencyInput } from '@/components/currency-input';
import { InsightList } from '@/components/insight-list';
import { useToast } from '@/hooks/use-toast';
import { formatIDR, formatNumber } from '@/lib/format';
import { useCreateModuleScenario } from '@workspace/api-client-react';

interface Props {
  canSave: boolean;
  onScenarioSaved: () => void;
}

interface Tier {
  id: string;
  minClients: number;
  commissionPercent: number;
}

export default function KomisiCalculatorPage({ canSave, onScenarioSaved }: Props) {
  const [activeTab, setActiveTab] = useState<'tiered' | 'bep_staff'>('tiered');

  // --- State Tab 1: Tiered Commission ---
  const [employeeName, setEmployeeName] = useState('Staf Senior');
  const [baseSalary, setBaseSalary] = useState(2000000);
  const [avgServicePrice, setAvgServicePrice] = useState(80000);
  const [monthlyClientsCount, setMonthlyClientsCount] = useState(85);

  const [tiers, setTiers] = useState<Tier[]>([
    { id: '1', minClients: 0, commissionPercent: 15 },
    { id: '2', minClients: 50, commissionPercent: 25 },
    { id: '3', minClients: 80, commissionPercent: 35 },
  ]);

  // --- State Tab 2: BEP Per Karyawan / Stylist ---
  const [staffTitle, setStaffTitle] = useState('Senior Stylist');
  const [staffSalary, setStaffSalary] = useState(2500000);
  const [staffOverhead, setStaffOverhead] = useState(500000); // Biaya tempat/stasiun/peralatan
  const [staffCommissionPct, setStaffCommissionPct] = useState(20); // 20%
  const [staffAvgServiceRate, setStaffAvgServiceRate] = useState(100000);
  const [workingDays, setWorkingDays] = useState(26);
  const [actualMonthlyClients, setActualMonthlyClients] = useState(70);

  const [saveOpen, setSaveOpen] = useState(false);
  const [scenarioName, setScenarioName] = useState('');
  const { toast } = useToast();

  const createScenario = useCreateModuleScenario({
    mutation: {
      onSuccess: () => {
        setSaveOpen(false);
        setScenarioName('');
        toast({ title: 'Skenario berhasil disimpan' });
        onScenarioSaved();
      },
      onError: (err: any) => {
        const msg = err?.data?.error || err?.message || 'Terjadi kesalahan saat menyimpan skenario.';
        toast({ title: 'Gagal menyimpan skenario', description: msg, variant: 'destructive' });
      },
    },
  });

  // --- Calculation Tab 1 ---
  const grossRevenue1 = monthlyClientsCount * avgServicePrice;
  const sortedTiers = [...tiers].sort((a, b) => b.minClients - a.minClients);
  const activeTier = sortedTiers.find((t) => monthlyClientsCount >= t.minClients) || sortedTiers[sortedTiers.length - 1];
  const effectiveCommissionPercent = activeTier ? activeTier.commissionPercent : 0;
  const commissionNominal1 = (grossRevenue1 * effectiveCommissionPercent) / 100;
  const totalTakeHomePay1 = baseSalary + commissionNominal1;
  const payrollRatio1 = grossRevenue1 > 0 ? (totalTakeHomePay1 / grossRevenue1) * 100 : 0;
  const netContribution1 = grossRevenue1 - totalTakeHomePay1;

  const insights1: Array<{ severity: 'success' | 'warning' | 'danger' | 'info'; code: string; message: string }> = [];

  if (payrollRatio1 > 50) {
    insights1.push({
      severity: 'danger',
      code: 'payroll_too_high',
      message: `PERINGATAN: Beban gaji & komisi menyerap ${payrollRatio1.toFixed(1)}% dari total omset staf. Ini berisiko merugikan pemilik usaha.`,
    });
  } else if (payrollRatio1 > 40) {
    insights1.push({
      severity: 'warning',
      code: 'payroll_moderate',
      message: `Beban gaji & komisi (${payrollRatio1.toFixed(1)}%) cukup tinggi. Pastikan biaya tempat/sewa terkontrol dengan baik.`,
    });
  } else {
    insights1.push({
      severity: 'success',
      code: 'payroll_healthy',
      message: `Skema komisi berjenjang aman dengan rasio beban gaji ${payrollRatio1.toFixed(1)}% dari omset.`,
    });
  }

  insights1.push({
    severity: 'info',
    code: 'tier_incentive',
    message: `Saat staf mencapai ${activeTier?.minClients ?? 0}+ klien/bulan, komisi otomatis naik ke ${effectiveCommissionPercent}%. Ini mendorong motivasi kerja.`,
  });

  // --- Calculation Tab 2: BEP Per Karyawan ---
  const totalFixedCostPerStaff = staffSalary + staffOverhead; // Rp total pengeluaran tetap untuk staf ini
  const ownerMarginPct = Math.max(0, 100 - staffCommissionPct); // % omset yang masuk ke pemilik
  
  // BEP Omset = Total Fixed Cost / (Owner Margin Pct / 100)
  const bepGrossRevenueStaff = ownerMarginPct > 0 ? totalFixedCostPerStaff / (ownerMarginPct / 100) : 0;
  const bepClientsCountStaff = staffAvgServiceRate > 0 ? Math.ceil(bepGrossRevenueStaff / staffAvgServiceRate) : 0;
  const bepClientsDailyStaff = workingDays > 0 ? (bepClientsCountStaff / workingDays).toFixed(1) : '0';

  const actualRevenueStaff = actualMonthlyClients * staffAvgServiceRate;
  const actualCommissionStaff = (actualRevenueStaff * staffCommissionPct) / 100;
  const actualNetToOwner = actualRevenueStaff - (totalFixedCostPerStaff + actualCommissionStaff);
  const isProfitableStaff = actualNetToOwner >= 0;

  const insights2: Array<{ severity: 'success' | 'warning' | 'danger' | 'info'; code: string; message: string }> = [];

  if (!isProfitableStaff) {
    insights2.push({
      severity: 'danger',
      code: 'staff_unprofitable',
      message: `Staf saat ini merugi sebesar ${formatIDR(Math.abs(actualNetToOwner))}/bulan. Staf perlu menambah minimal ${Math.max(0, bepClientsCountStaff - actualMonthlyClients)} klien lagi untuk mencapai titik impas (BEP).`,
    });
  } else {
    insights2.push({
      severity: 'success',
      code: 'staff_profitable',
      message: `Staf telah melampaui BEP! Kontribusi laba bersih untuk usaha adalah ${formatIDR(actualNetToOwner)}/bulan.`,
    });
  }

  insights2.push({
    severity: 'info',
    code: 'staff_bep_target',
    message: `Target BEP minimal agar staf tidak merugikan usaha: ${bepClientsCountStaff} klien/bulan (rata-rata ${bepClientsDailyStaff} klien/hari kerja).`,
  });

  function addTier() {
    setTiers((prev) => [
      ...prev,
      { id: Date.now().toString(), minClients: (prev[prev.length - 1]?.minClients || 0) + 30, commissionPercent: 40 },
    ]);
  }

  function removeTier(id: string) {
    if (tiers.length <= 1) {
      toast({ title: 'Minimal harus ada 1 tingkatan komisi', variant: 'destructive' });
      return;
    }
    setTiers((prev) => prev.filter((t) => t.id !== id));
  }

  function updateTier(id: string, field: keyof Tier, val: number) {
    setTiers((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: val } : t)));
  }

  function handleSave() {
    if (!canSave) {
      toast({ title: 'Batas skenario tercapai. Upgrade ke User Berbayar.', variant: 'destructive' });
      return;
    }

    if (activeTab === 'tiered') {
      createScenario.mutate({
        data: {
          name: scenarioName || `Skema Komisi ${employeeName}`,
          moduleType: 'komisi',
          moduleInput: { employeeName, baseSalary, avgServicePrice, monthlyClientsCount, tiers },
          resultSnapshot: {
            employeeName,
            baseSalary,
            avgServicePrice,
            monthlyClientsCount,
            grossRevenue: grossRevenue1,
            effectiveCommissionPercent,
            commissionNominal: commissionNominal1,
            totalTakeHomePay: totalTakeHomePay1,
            payrollRatio: payrollRatio1,
            netContribution: netContribution1,
            insights: insights1,
          },
        },
      });
    } else {
      createScenario.mutate({
        data: {
          name: scenarioName || `BEP Staf ${staffTitle}`,
          moduleType: 'komisi',
          moduleInput: { staffTitle, staffSalary, staffOverhead, staffCommissionPct, staffAvgServiceRate, actualMonthlyClients, workingDays },
          resultSnapshot: {
            staffTitle,
            staffSalary,
            staffOverhead,
            staffCommissionPct,
            totalFixedCostPerStaff,
            bepGrossRevenueStaff,
            bepClientsCountStaff,
            bepClientsDailyStaff,
            actualMonthlyClients,
            actualNetToOwner,
            isProfitableStaff,
            insights: insights2,
          },
        },
      });
    }
  }

  return (
    <div className="space-y-6" data-testid="page-komisi">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="tiered" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Komisi Berjenjang (Tiered)
          </TabsTrigger>
          <TabsTrigger value="bep_staff" className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-primary" />
            Kalkulator BEP Per Karyawan / Stylist
          </TabsTrigger>
        </TabsList>

        {/* --- TAB 1: TIERED COMMISSION --- */}
        <TabsContent value="tiered">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6">
            <Card className="border-border shadow-xs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Simulasi Komisi Staf Berjenjang
                </CardTitle>
                <CardDescription>
                  Rancang skema insentif bertingkat untuk memotivasi staf melayani lebih banyak klien tanpa mengorbankan margin usaha.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">Jabatan / Kategori Staf</Label>
                    <Input
                      value={employeeName}
                      onChange={(e) => setEmployeeName(e.target.value)}
                      placeholder="Cth: Terapis Senior"
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Gaji Pokok Bulanan (Rp)</Label>
                    <CurrencyInput
                      value={baseSalary}
                      onValueChange={setBaseSalary}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">Rata-rata Tarif Layanan (Rp)</Label>
                    <CurrencyInput
                      value={avgServicePrice}
                      onValueChange={setAvgServicePrice}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Estimasi Klien Dilayani / Bulan</Label>
                    <Input
                      type="number"
                      min={1}
                      value={monthlyClientsCount}
                      onChange={(e) => setMonthlyClientsCount(Number(e.target.value))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Tingkatan Komisi Berdasarkan Target Klien
                    </Label>
                    <Button size="xs" variant="outline" onClick={addTier} className="h-7 text-xs">
                      <Plus className="h-3.5 w-3.5 mr-1" /> Tambah Tier
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {tiers.map((t, idx) => (
                      <div
                        key={t.id}
                        className="grid grid-cols-[1fr_1fr_32px] gap-2 items-center bg-muted/40 p-2.5 rounded-lg border border-border/50 text-xs"
                      >
                        <div>
                          <Label className="text-[10px] text-muted-foreground">
                            Minimal Klien (Tier {idx + 1})
                          </Label>
                          <Input
                            type="number"
                            min={0}
                            value={t.minClients}
                            onChange={(e) => updateTier(t.id, 'minClients', Number(e.target.value))}
                            className="h-8 text-xs bg-background"
                          />
                        </div>
                        <div>
                          <Label className="text-[10px] text-muted-foreground">Komisi (%)</Label>
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={t.commissionPercent}
                            onChange={(e) => updateTier(t.id, 'commissionPercent', Number(e.target.value))}
                            className="h-8 text-xs bg-background"
                          />
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeTier(t.id)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive self-end"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Output Card 1 */}
            <div className="space-y-4">
              <Card className="border-border shadow-xs bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span>Hasil Analisis Komisi</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setScenarioName(`Skema Komisi ${employeeName}`);
                        setSaveOpen(true);
                      }}
                      disabled={!canSave}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <Save className="h-3.5 w-3.5" /> Simpan
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="p-3 bg-muted/30 rounded-lg border border-border/50 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Total Omset Staf</p>
                      <p className="text-base font-bold text-foreground mt-0.5">{formatIDR(grossRevenue1)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Tier Komisi Aktif</p>
                      <p className="text-base font-bold text-primary mt-0.5">{effectiveCommissionPercent}%</p>
                    </div>
                  </div>

                  <div className="p-3 bg-card rounded-lg border border-border space-y-2">
                    <div className="flex justify-between py-1 border-b border-border/50">
                      <span className="text-muted-foreground">Gaji Pokok</span>
                      <span className="font-medium text-foreground">{formatIDR(baseSalary)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50">
                      <span className="text-muted-foreground">Nominal Komisi ({effectiveCommissionPercent}%)</span>
                      <span className="font-medium text-primary">{formatIDR(commissionNominal1)}</span>
                    </div>
                    <div className="flex justify-between py-1 font-semibold text-sm">
                      <span>Total Gaji Diterima Staf (THP)</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">{formatIDR(totalTakeHomePay1)}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-accent/40 rounded-lg border border-border flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">Sisa Kontribusi Bersih untuk Usaha</p>
                      <p className="text-[11px] text-muted-foreground">
                        (Omset dikurangi Total Gaji Staf)
                      </p>
                    </div>
                    <span className="text-base font-bold text-primary">{formatIDR(netContribution1)}</span>
                  </div>

                  <InsightList insights={insights1} />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* --- TAB 2: BEP PER KARYAWAN / STYLIST --- */}
        <TabsContent value="bep_staff">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6" data-testid="bep-staff-calculator">
            <Card className="border-border shadow-xs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-primary" />
                  Parameter BEP Per Stylist / Karyawan
                </CardTitle>
                <CardDescription>
                  Hitung omset dan jumlah klien minimal yang harus dihasilkan oleh seorang karyawan agar menutup gaji & biaya operasional dirinya.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">Nama / Nama Stylist</Label>
                    <Input
                      value={staffTitle}
                      onChange={(e) => setStaffTitle(e.target.value)}
                      placeholder="Cth: Mas Budi (Barber)"
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Gaji Pokok & Tunjangan (Rp/Bln)</Label>
                    <CurrencyInput
                      value={staffSalary}
                      onValueChange={setStaffSalary}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs font-medium">Alokasi Biaya Stasiun / Peralatan (Rp)</Label>
                    <CurrencyInput
                      value={staffOverhead}
                      onValueChange={setStaffOverhead}
                      className="mt-1 h-9 text-xs"
                    />
                    <p className="text-[10px] text-muted-foreground mt-0.5">Biaya sewa tempat, listrik, atau alat per staf</p>
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Persentase Komisi Staf (%)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={staffCommissionPct}
                      onChange={(e) => setStaffCommissionPct(Number(e.target.value))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border">
                  <div>
                    <Label className="text-xs font-medium">Rata Tarif / Klien (Rp)</Label>
                    <CurrencyInput
                      value={staffAvgServiceRate}
                      onValueChange={setStaffAvgServiceRate}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Hari Kerja / Bln</Label>
                    <Input
                      type="number"
                      min={1}
                      max={31}
                      value={workingDays}
                      onChange={(e) => setWorkingDays(Number(e.target.value))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Realisasi Klien Saat Ini</Label>
                    <Input
                      type="number"
                      min={0}
                      value={actualMonthlyClients}
                      onChange={(e) => setActualMonthlyClients(Number(e.target.value))}
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Output BEP Per Stylist */}
            <div className="space-y-4">
              <Card className="border-border shadow-xs bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span>Hasil Titik Impas (BEP) Staf</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setScenarioName(`BEP Staf ${staffTitle}`);
                        setSaveOpen(true);
                      }}
                      disabled={!canSave}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <Save className="h-3.5 w-3.5" /> Simpan Skenario
                    </Button>
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 text-xs">
                  {/* Highlight BEP Box */}
                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 space-y-3">
                    <div className="flex items-center justify-between border-b border-primary/15 pb-2">
                      <span className="font-semibold text-foreground text-xs">BEP Omset Minimal Staf</span>
                      <span className="text-lg font-extrabold text-primary">{formatIDR(bepGrossRevenueStaff)}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <p className="text-[11px] text-muted-foreground">Target Klien per Bulan</p>
                        <p className="text-base font-bold text-foreground mt-0.5">{bepClientsCountStaff} Klien</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground">Target Klien per Hari Kerja</p>
                        <p className="text-base font-bold text-foreground mt-0.5">{bepClientsDailyStaff} Klien / hari</p>
                      </div>
                    </div>
                  </div>

                  {/* Financial Breakdown Table */}
                  <div className="p-3 bg-muted/30 rounded-lg border border-border space-y-2">
                    <div className="flex justify-between py-1 border-b border-border/50">
                      <span className="text-muted-foreground">Total Biaya Beban Staf (Gaji + Overhead)</span>
                      <span className="font-medium">{formatIDR(totalFixedCostPerStaff)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50">
                      <span className="text-muted-foreground">Porsi Omset Masuk Pemilik Usaha</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">{ownerMarginPct}%</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/50">
                      <span className="text-muted-foreground">Omset Realisasi Staf Saat Ini</span>
                      <span className="font-semibold text-foreground">{formatIDR(actualRevenueStaff)}</span>
                    </div>
                    <div className="flex justify-between py-1 font-bold text-sm">
                      <span>Laba/Rugi Bersih Usaha dari Staf Ini</span>
                      <span className={isProfitableStaff ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-destructive font-extrabold'}>
                        {formatIDR(actualNetToOwner)}
                      </span>
                    </div>
                  </div>

                  <InsightList insights={insights2} />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Save Modal */}
      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simpan Skenario Staf</DialogTitle>
            <DialogDescription>Simpan parameter simulasi komisi atau BEP staf ini ke skenario Anda.</DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Label className="text-xs font-medium">Nama Skenario</Label>
            <Input
              value={scenarioName}
              onChange={(e) => setScenarioName(e.target.value)}
              placeholder="Cth: BEP Barber Senior 2026"
              className="mt-1"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSave} disabled={createScenario.isPending}>
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

