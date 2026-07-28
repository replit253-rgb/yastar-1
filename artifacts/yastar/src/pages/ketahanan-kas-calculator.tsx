import { useState } from 'react';
import { ShieldAlert, DollarSign, AlertTriangle, TrendingDown, Save, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CurrencyInput } from '@/components/currency-input';
import { formatIDR } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { useCreateModuleScenario } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Props {
  canSave?: boolean;
  onScenarioSaved?: () => void;
}

export default function KetahananKasCalculatorPage({ canSave = true, onScenarioSaved }: Props) {
  const [saldoKasSaatIni, setSaldoKasSaatIni] = useState(30000000);
  const [biayaTetapBulan, setBiayaTetapBulan] = useState(12000000);
  const [omsetNormalBulan, setOmsetNormalBulan] = useState(35000000);
  const [marginHppPersen, setMarginHppPersen] = useState(25); // % HPP dari omset

  const [scenarioName, setScenarioName] = useState('');
  const [saveOpen, setSaveOpen] = useState(false);
  const { toast } = useToast();

  const createScenario = useCreateModuleScenario({
    mutation: {
      onSuccess: () => {
        setSaveOpen(false);
        setScenarioName('');
        toast({ title: 'Skenario Ketahanan Kas Disimpan' });
        if (onScenarioSaved) onScenarioSaved();
      },
      onError: (err: any) => {
        const msg = err?.data?.error || err?.message || 'Terjadi kesalahan saat menyimpan skenario.';
        toast({ title: 'Gagal menyimpan skenario', description: msg, variant: 'destructive' });
      },
    },
  });

  // Calculate stress tests
  const calculateRunway = (penurunanOmsetPersen: number) => {
    const omsetSimulasi = omsetNormalBulan * (1 - penurunanOmsetPersen / 100);
    const hppSimulasi = omsetSimulasi * (marginHppPersen / 100);
    const totalPengeluaran = biayaTetapBulan + hppSimulasi;
    const arusKasBersihBulan = omsetSimulasi - totalPengeluaran;

    let runwayBulan = 999;
    if (arusKasBersihBulan < 0) {
      runwayBulan = saldoKasSaatIni / Math.abs(arusKasBersihBulan);
    }

    return { omsetSimulasi, totalPengeluaran, arusKasBersihBulan, runwayBulan };
  };

  const stress30 = calculateRunway(30);
  const stress50 = calculateRunway(50);
  const stress80 = calculateRunway(80);

  const danaDaruratIdeal6Bulan = biayaTetapBulan * 6;

  return (
    <div className="space-y-6" data-testid="page-ketahanan-kas">
      <Card className="border-border shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-primary" />
              Simulasi Ketahanan Arus Kas &amp; Crisis Buffer
            </CardTitle>
            <Badge variant="outline" className="text-xs bg-primary/5 text-primary">
              Runway &amp; Stress Test
            </Badge>
          </div>
          <CardDescription>
            Uji berapa bulan bisnis salon/barbershop Anda dapat bertahan jika omset mendadak turun akibat low-season atau renovasi.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-muted/30 p-4 rounded-xl border border-border/60">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Saldo Kas / Tabungan Usaha (Rp)</Label>
              <CurrencyInput
                value={saldoKasSaatIni}
                onValueChange={setSaldoKasSaatIni}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Biaya Operasional Tetap / Bln (Rp)</Label>
              <CurrencyInput
                value={biayaTetapBulan}
                onValueChange={setBiayaTetapBulan}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Omset Normal Bulanan (Rp)</Label>
              <CurrencyInput
                value={omsetNormalBulan}
                onValueChange={setOmsetNormalBulan}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Estimasi Rasio HPP / Variabel (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={marginHppPersen}
                onChange={(e) => setMarginHppPersen(Number(e.target.value))}
                className="h-9 text-xs bg-background"
              />
            </div>
          </div>

          {/* Stress Test Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-border/80 bg-card shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                  <span>Skenario Omset Turun 30%</span>
                  <Badge variant="outline" className="text-[10px]">Low Season</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="text-xl font-bold text-foreground">
                  {stress30.arusKasBersihBulan >= 0 ? 'Masih Surplus' : `${stress30.runwayBulan.toFixed(1)} Bulan`}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Arus Kas: <span className={stress30.arusKasBersihBulan >= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>{formatIDR(stress30.arusKasBersihBulan)}</span> / bulan.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                  <span>Skenario Omset Turun 50%</span>
                  <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-700">Sedang Crisis</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="text-xl font-bold text-foreground">
                  {stress50.arusKasBersihBulan >= 0 ? 'Masih Surplus' : `${stress50.runwayBulan.toFixed(1)} Bulan`}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Arus Kas: <span className={stress50.arusKasBersihBulan >= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>{formatIDR(stress50.arusKasBersihBulan)}</span> / bulan.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card shadow-2xs">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground flex items-center justify-between">
                  <span>Skenario Extreme (Turun 80%)</span>
                  <Badge variant="outline" className="text-[10px] bg-rose-500/10 text-rose-600">Darurat</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="text-xl font-bold text-foreground">
                  {stress80.arusKasBersihBulan >= 0 ? 'Masih Surplus' : `${stress80.runwayBulan.toFixed(1)} Bulan`}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Arus Kas: <span className={stress80.arusKasBersihBulan >= 0 ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>{formatIDR(stress80.arusKasBersihBulan)}</span> / bulan.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
            <h4 className="text-xs font-bold text-primary flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Target Dana Darurat Operasional Ideal
            </h4>
            <p className="text-xs text-foreground/80 leading-relaxed">
              Rekomendasi dana cadangan minimal untuk 6 bulan biaya tetap adalah <strong>{formatIDR(danaDaruratIdeal6Bulan)}</strong>. Saldo kas Anda saat ini mencukupi <strong>{((saldoKasSaatIni / danaDaruratIdeal6Bulan) * 100).toFixed(0)}%</strong> dari dana cadangan ideal.
            </p>
          </div>

          {canSave && (
            <div className="flex justify-end pt-2">
              <Button onClick={() => setSaveOpen(true)}>
                <Save className="h-4 w-4 mr-2" /> Simpan Skenario Ketahanan Kas
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simpan Skenario Ketahanan Kas</DialogTitle>
            <DialogDescription>Beri nama skenario ketahanan kas ini.</DialogDescription>
          </DialogHeader>
          <Input
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="Cth: Ketahanan Kas Saldo 30 Juta"
          />
          <DialogFooter>
            <Button
              disabled={!scenarioName.trim() || createScenario.isPending}
              onClick={() =>
                createScenario.mutate({
                  data: {
                    name: scenarioName.trim(),
                    moduleType: 'ketahanan_kas',
                    moduleInput: { saldoKasSaatIni, biayaTetapBulan, omsetNormalBulan, marginHppPersen },
                    resultSnapshot: { stress30, stress50, stress80, danaDaruratIdeal6Bulan },
                  },
                })
              }
            >
              {createScenario.isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
