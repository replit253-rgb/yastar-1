import { useState } from 'react';
import { CalendarClock, Layers, Trash2, ArrowRightLeft, Check, Sparkles, SlidersHorizontal } from 'lucide-react';
import { useDeleteScenario, useListScenarios } from '@workspace/api-client-react';
import type { Scenario } from '@workspace/api-client-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { formatDate, formatIDR, formatNumber } from '@/lib/format';

const MODULE_LABELS: Record<string, string> = {
  target_mundur: 'Target Profit → Klien',
  break_even_karyawan: 'BEP Karyawan',
  hpp: 'Hitung HPP',
  harga_jual: 'Uji Harga Jual',
  bep_usaha: 'Titik Impas Usaha',
  ekspansi: 'Kelayakan Cabang',
  pinjaman: 'Simulasi Pinjaman',
  pajak: 'Estimasi Pajak',
  bundling: 'Bundling Promo',
  komisi: 'Skema Komisi & BEP Staf',
  kapasitas_kursi: 'Kapasitas Kursi & Staf',
  target_staf: 'Target Harian Staf',
  ketahanan_kas: 'Ketahanan Kas',
};

function ScenarioSummary({ scenario }: { scenario: Scenario }) {
  const mt = scenario.moduleType ?? 'target_mundur';
  const result = (scenario.resultSnapshot || {}) as Record<string, unknown>;

  if (mt === 'target_mundur') {
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-xs text-muted-foreground block">Target laba</span>
          <span className="font-medium">{formatIDR(scenario.targetProfit ?? (result.targetProfit as number))}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">Klien dibutuhkan</span>
          <span className="font-medium">
            {formatNumber((result.clientsNeededTotal as number) || 0, 0)} / bulan
          </span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">Utilisasi</span>
          <span className="font-medium">{formatNumber((result.utilizationPercent as number) || 0, 0)}%</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">Status</span>
          <Badge variant={(result.isRealistic as boolean) ? 'default' : 'destructive'}>
            {(result.isRealistic as boolean) ? 'Realistis' : 'Perlu ditinjau'}
          </Badge>
        </div>
      </div>
    );
  }

  if (mt === 'hpp') {
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-xs text-muted-foreground block">HPP</span>
          <span className="font-medium">{formatIDR((result.hpp as number) || 0)}</span>
        </div>
        {result.margin !== null && result.margin !== undefined && (
          <div>
            <span className="text-xs text-muted-foreground block">Margin</span>
            <span className="font-medium">{formatNumber((result.margin as number) || 0, 1)}%</span>
          </div>
        )}
      </div>
    );
  }

  if (mt === 'bep_usaha') {
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-xs text-muted-foreground block">Unit BEP / Bulan</span>
          <span className="font-medium">
            {Number.isFinite(result.unitBepBulanan as number) ? formatNumber(result.unitBepBulanan as number, 0) : '∞'}
          </span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">Revenue BEP</span>
          <span className="font-medium">
            {Number.isFinite(result.revenueBepBulanan as number) ? formatIDR(result.revenueBepBulanan as number) : '—'}
          </span>
        </div>
      </div>
    );
  }

  if (mt === 'harga_jual') {
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        {result.hargaDariMargin !== null && (
          <div>
            <span className="text-xs text-muted-foreground block">Harga dari Margin</span>
            <span className="font-medium">{formatIDR((result.hargaDariMargin as number) || 0)}</span>
          </div>
        )}
        {result.marginAktual !== null && result.marginAktual !== undefined && (
          <div>
            <span className="text-xs text-muted-foreground block">Margin Aktual</span>
            <span className="font-medium">{formatNumber((result.marginAktual as number) || 0, 1)}%</span>
          </div>
        )}
        <div>
          <span className="text-xs text-muted-foreground block">HPP</span>
          <span className="font-medium">{formatIDR((result.hpp as number) || 0)}</span>
        </div>
      </div>
    );
  }

  if (mt === 'pajak') {
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-xs text-muted-foreground block">Pajak / Bulan</span>
          <span className="font-medium">{formatIDR((result.pajakBulanan as number) || 0)}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">Skema</span>
          <span className="font-medium">{result.skema === 'ppfinal' ? 'PPh Final 0,5%' : 'PPh Pasal 17'}</span>
        </div>
      </div>
    );
  }

  if (mt === 'ekspansi') {
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-xs text-muted-foreground block">Payback Period</span>
          <span className="font-medium">
            {Number.isFinite(result.paybackPeriodBulan as number) ? `${formatNumber(result.paybackPeriodBulan as number, 0)} bulan` : '∞'}
          </span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">ROI Tahunan</span>
          <span className="font-medium">
            {Number.isFinite(result.roiTahunan as number) ? `${formatNumber(result.roiTahunan as number, 1)}%` : '—'}
          </span>
        </div>
      </div>
    );
  }

  if (mt === 'pinjaman') {
    return (
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-xs text-muted-foreground block">Cicilan / Bulan</span>
          <span className="font-medium">{formatIDR((result.cicilanBulanan as number) || 0)}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">Total Bunga</span>
          <span className="font-medium">{formatIDR((result.totalBunga as number) || 0)}</span>
        </div>
      </div>
    );
  }

  return (
    <p className="text-xs text-muted-foreground">Lihat detail skenario untuk informasi lengkap.</p>
  );
}

function ScenarioComparisonView({ scenarios }: { scenarios: Scenario[] }) {
  const [selectedIdA, setSelectedIdA] = useState<string>(scenarios[0] ? String(scenarios[0].id) : '');
  const [selectedIdB, setSelectedIdB] = useState<string>(scenarios[1] ? String(scenarios[1].id) : (scenarios[0] ? String(scenarios[0].id) : ''));

  const scA = scenarios.find((s) => String(s.id) === selectedIdA);
  const scB = scenarios.find((s) => String(s.id) === selectedIdB);

  const resA = (scA?.resultSnapshot || {}) as Record<string, any>;
  const resB = (scB?.resultSnapshot || {}) as Record<string, any>;

  return (
    <div className="space-y-6" data-testid="scenario-comparison-view">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Selector A */}
        <Card className="border-indigo-200 dark:border-indigo-900 bg-indigo-50/20 dark:bg-indigo-950/10">
          <CardHeader className="pb-3">
            <Badge className="w-fit bg-indigo-600 text-white text-[10px] mb-1">Skenario A (Awal / Base)</Badge>
            <CardTitle className="text-sm font-bold">Pilih Skenario A</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedIdA} onValueChange={setSelectedIdA}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Pilih Skenario A" />
              </SelectTrigger>
              <SelectContent>
                {scenarios.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.name} ({MODULE_LABELS[s.moduleType ?? 'target_mundur'] ?? s.moduleType})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Selector B */}
        <Card className="border-emerald-200 dark:border-emerald-900 bg-emerald-50/20 dark:bg-emerald-950/10">
          <CardHeader className="pb-3">
            <Badge className="w-fit bg-emerald-600 text-white text-[10px] mb-1">Skenario B (Alternatif)</Badge>
            <CardTitle className="text-sm font-bold">Pilih Skenario B</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedIdB} onValueChange={setSelectedIdB}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Pilih Skenario B" />
              </SelectTrigger>
              <SelectContent>
                {scenarios.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.name} ({MODULE_LABELS[s.moduleType ?? 'target_mundur'] ?? s.moduleType})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {scA && scB ? (
        <Card className="border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5 text-primary" />
              Hasil Perbandingan Side-by-Side
            </CardTitle>
            <CardDescription>
              Membandingkan parameter dan hasil proyeksi antara <strong>{scA.name}</strong> dan <strong>{scB.name}</strong>.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Header comparison table */}
            <div className="grid grid-cols-3 gap-2 p-3 bg-muted rounded-lg text-xs font-bold text-foreground">
              <div>Metrik / Parameter</div>
              <div className="text-center text-indigo-700 dark:text-indigo-400">Skenario A</div>
              <div className="text-center text-emerald-700 dark:text-emerald-400">Skenario B</div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                <div className="text-muted-foreground font-medium">Nama Skenario</div>
                <div className="text-center font-bold text-foreground">{scA.name}</div>
                <div className="text-center font-bold text-foreground">{scB.name}</div>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                <div className="text-muted-foreground font-medium">Modul Simulasi</div>
                <div className="text-center">
                  <Badge variant="outline" className="text-[10px]">
                    {MODULE_LABELS[scA.moduleType ?? 'target_mundur'] ?? scA.moduleType}
                  </Badge>
                </div>
                <div className="text-center">
                  <Badge variant="outline" className="text-[10px]">
                    {MODULE_LABELS[scB.moduleType ?? 'target_mundur'] ?? scB.moduleType}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                <div className="text-muted-foreground font-medium">Tanggal Dibuat</div>
                <div className="text-center text-muted-foreground">{formatDate(scA.createdAt)}</div>
                <div className="text-center text-muted-foreground">{formatDate(scB.createdAt)}</div>
              </div>

              {/* Dynamic Metrics Comparison depending on module */}
              {(scA.targetProfit !== null || scB.targetProfit !== null) && (
                <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center bg-accent/30 rounded px-1">
                  <div className="font-semibold text-foreground">Target Laba Bersih</div>
                  <div className="text-center font-bold">{scA.targetProfit ? formatIDR(scA.targetProfit) : '—'}</div>
                  <div className="text-center font-bold">{scB.targetProfit ? formatIDR(scB.targetProfit) : '—'}</div>
                </div>
              )}

              {/* Common numeric fields comparison */}
              {resA.clientsNeededTotal !== undefined || resB.clientsNeededTotal !== undefined ? (
                <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                  <div className="text-muted-foreground font-medium">Klien Dibutuhkan / Bln</div>
                  <div className="text-center font-semibold">{formatNumber(resA.clientsNeededTotal || 0, 0)}</div>
                  <div className="text-center font-semibold">{formatNumber(resB.clientsNeededTotal || 0, 0)}</div>
                </div>
              ) : null}

              {resA.utilizationPercent !== undefined || resB.utilizationPercent !== undefined ? (
                <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                  <div className="text-muted-foreground font-medium">Persentase Utilisasi</div>
                  <div className="text-center font-semibold">{formatNumber(resA.utilizationPercent || 0, 0)}%</div>
                  <div className="text-center font-semibold">{formatNumber(resB.utilizationPercent || 0, 0)}%</div>
                </div>
              ) : null}

              {resA.hpp !== undefined || resB.hpp !== undefined ? (
                <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                  <div className="text-muted-foreground font-medium">HPP / COGS</div>
                  <div className="text-center font-semibold">{formatIDR(resA.hpp || 0)}</div>
                  <div className="text-center font-semibold">{formatIDR(resB.hpp || 0)}</div>
                </div>
              ) : null}

              {resA.unitBepBulanan !== undefined || resB.unitBepBulanan !== undefined ? (
                <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                  <div className="text-muted-foreground font-medium">Titik Impas (Unit BEP)</div>
                  <div className="text-center font-semibold">{formatNumber(resA.unitBepBulanan || 0, 0)} unit</div>
                  <div className="text-center font-semibold">{formatNumber(resB.unitBepBulanan || 0, 0)} unit</div>
                </div>
              ) : null}

              {resA.paybackPeriodBulan !== undefined || resB.paybackPeriodBulan !== undefined ? (
                <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                  <div className="text-muted-foreground font-medium">Payback Period</div>
                  <div className="text-center font-semibold">{formatNumber(resA.paybackPeriodBulan || 0, 0)} bulan</div>
                  <div className="text-center font-semibold">{formatNumber(resB.paybackPeriodBulan || 0, 0)} bulan</div>
                </div>
              ) : null}

              {resA.cicilanBulanan !== undefined || resB.cicilanBulanan !== undefined ? (
                <div className="grid grid-cols-3 gap-2 py-2 border-b border-border items-center">
                  <div className="text-muted-foreground font-medium">Angsuran Pinjaman / Bln</div>
                  <div className="text-center font-semibold">{formatIDR(resA.cicilanBulanan || 0)}</div>
                  <div className="text-center font-semibold">{formatIDR(resB.cicilanBulanan || 0)}</div>
                </div>
              ) : null}
            </div>

            {/* Insight / Decision Box */}
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs text-primary">
                <Sparkles className="h-4 w-4" />
                Kesimpulan Perbandingan Skenario
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {scA.id === scB.id
                  ? 'Anda memilih skenario yang sama pada Skenario A dan B. Pilih skenario lain untuk melihat perbandingan perbedaan.'
                  : `Perbandingan antara "${scA.name}" dan "${scB.name}" dapat membantu Anda mengambil keputusan strategis terbaik untuk arus kas dan kapasitas operasional bisnis.`}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

export default function ScenariosPage() {
  const { data: scenarios = [], isLoading } = useListScenarios();
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [filterModule, setFilterModule] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'list' | 'compare'>('list');
  const { toast } = useToast();

  const deleteScenario = useDeleteScenario({
    mutation: {
      onSuccess: () => {
        setPendingDeleteId(null);
        toast({ title: 'Skenario dihapus' });
      },
      onError: () =>
        toast({ title: 'Gagal menghapus skenario', variant: 'destructive' }),
    },
  });

  const filtered = filterModule === 'all'
    ? scenarios
    : scenarios.filter(s => (s.moduleType ?? 'target_mundur') === filterModule);

  const usedModuleTypes = [...new Set(scenarios.map(s => s.moduleType ?? 'target_mundur'))];

  if (isLoading) {
    return <p className="text-muted-foreground" data-testid="text-scenarios-loading">Memuat skenario...</p>;
  }

  if (scenarios.length === 0) {
    return (
      <Card className="border-dashed" data-testid="card-scenarios-empty">
        <CardContent className="text-center py-16 text-muted-foreground">
          <Layers className="h-8 w-8 mx-auto mb-3 opacity-40" />
          <p>Belum ada skenario tersimpan. Jalankan simulasi di tab "Simulasi Bisnis" lalu simpan hasilnya.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-scenarios">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <TabsList>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Daftar Skenario ({scenarios.length})
            </TabsTrigger>
            <TabsTrigger value="compare" className="flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4 text-primary" />
              Bandingkan Side-by-Side (A vs B)
            </TabsTrigger>
          </TabsList>

          {activeTab === 'list' && usedModuleTypes.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Filter Modul:</span>
              <Select value={filterModule} onValueChange={setFilterModule}>
                <SelectTrigger className="w-48 h-8 text-xs bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Modul</SelectItem>
                  {usedModuleTypes.map(mt => (
                    <SelectItem key={mt} value={mt}>{MODULE_LABELS[mt] ?? mt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <TabsContent value="list" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((scenario) => (
              <Card key={scenario.id} data-testid={`card-scenario-${scenario.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{scenario.name}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <CalendarClock className="h-3 w-3" /> {formatDate(scenario.createdAt)}
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0 text-xs">
                      {MODULE_LABELS[scenario.moduleType ?? 'target_mundur'] ?? scenario.moduleType}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <ScenarioSummary scenario={scenario} />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="self-end text-destructive hover:text-destructive text-xs"
                    onClick={() => setPendingDeleteId(scenario.id)}
                    data-testid={`button-delete-scenario-${scenario.id}`}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Hapus
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compare">
          <ScenarioComparisonView scenarios={scenarios} />
        </TabsContent>
      </Tabs>

      <Dialog open={pendingDeleteId !== null} onOpenChange={(open) => !open && setPendingDeleteId(null)}>
        <DialogContent data-testid="dialog-delete-scenario">
          <DialogHeader>
            <DialogTitle>Hapus skenario ini?</DialogTitle>
            <DialogDescription>Tindakan ini tidak dapat dibatalkan.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDeleteId(null)}>Batal</Button>
            <Button
              variant="destructive"
              disabled={deleteScenario.isPending}
              onClick={() => pendingDeleteId && deleteScenario.mutate({ id: pendingDeleteId })}
              data-testid="button-confirm-delete-scenario"
            >
              {deleteScenario.isPending ? 'Menghapus...' : 'Hapus'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

