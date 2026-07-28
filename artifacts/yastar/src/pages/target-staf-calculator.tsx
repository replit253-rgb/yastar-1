import { useState } from 'react';
import { Users, Calendar, CheckSquare, Target, Clock, ArrowRight, Save } from 'lucide-react';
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

export default function TargetStafCalculatorPage({ canSave = true, onScenarioSaved }: Props) {
  const [targetLabaBulan, setTargetLabaBulan] = useState(15000000);
  const [biayaTetap, setBiayaTetap] = useState(10000000);
  const [rataTiket, setRataTiket] = useState(60000);
  const [jumlahStaf, setJumlahStaf] = useState(3);
  const [hariKerjaStafBulan, setHariKerjaStafBulan] = useState(24);

  const [scenarioName, setScenarioName] = useState('');
  const [saveOpen, setSaveOpen] = useState(false);
  const { toast } = useToast();

  const createScenario = useCreateModuleScenario({
    mutation: {
      onSuccess: () => {
        setSaveOpen(false);
        setScenarioName('');
        toast({ title: 'Skenario Target Staf Disimpan' });
        if (onScenarioSaved) onScenarioSaved();
      },
      onError: (err: any) => {
        const msg = err?.data?.error || err?.message || 'Terjadi kesalahan saat menyimpan skenario.';
        toast({ title: 'Gagal menyimpan skenario', description: msg, variant: 'destructive' });
      },
    },
  });

  const targetOmsetBulanan = targetLabaBulan + biayaTetap;
  const totalKlienBulan = rataTiket > 0 ? Math.ceil(targetOmsetBulanan / rataTiket) : 0;
  const targetKlienPerStafBulan = jumlahStaf > 0 ? Math.ceil(totalKlienBulan / jumlahStaf) : 0;
  const targetKlienPerStafHari = hariKerjaStafBulan > 0 ? Math.ceil(targetKlienPerStafBulan / hariKerjaStafBulan) : 0;
  const targetOmsetPerStafHari = targetKlienPerStafHari * rataTiket;

  return (
    <div className="space-y-6" data-testid="page-target-staf">
      <Card className="border-border shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Breakdown Target Harian Staf & Capster
            </CardTitle>
            <Badge variant="outline" className="text-xs bg-primary/5 text-primary">
              Target Operasional Tim
            </Badge>
          </div>
          <CardDescription>
            Ubah angka target laba usaha bulanan menjadi kuota transaksi harian sederhana yang mudah dipahami dan dieksekusi oleh tim kapster/stylist.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-muted/30 p-4 rounded-xl border border-border/60">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Target Laba Bersih Bulanan (Rp)</Label>
              <CurrencyInput
                value={targetLabaBulan}
                onValueChange={setTargetLabaBulan}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Biaya Operasional Tetap (Rp)</Label>
              <CurrencyInput
                value={biayaTetap}
                onValueChange={setBiayaTetap}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Rata-rata Harga Service / Nota (Rp)</Label>
              <CurrencyInput
                value={rataTiket}
                onValueChange={setRataTiket}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Jumlah Staf / Capster Active</Label>
              <Input
                type="number"
                min={1}
                value={jumlahStaf}
                onChange={(e) => setJumlahStaf(Math.max(1, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Hari Kerja per Staf / Bulan (Hari)</Label>
              <Input
                type="number"
                min={1}
                max={31}
                value={hariKerjaStafBulan}
                onChange={(e) => setHariKerjaStafBulan(Math.max(1, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>
          </div>

          {/* Breakdown Target Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-border/80 bg-card shadow-2xs">
              <CardContent className="p-4 space-y-1">
                <span className="text-xs text-muted-foreground font-medium">Target Omset Bulanan Usaha</span>
                <div className="text-2xl font-bold text-foreground">{formatIDR(targetOmsetBulanan)}</div>
                <p className="text-[11px] text-muted-foreground">Total {totalKlienBulan} transaksi klien / bulan.</p>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card shadow-2xs">
              <CardContent className="p-4 space-y-1">
                <span className="text-xs text-muted-foreground font-medium">Target per Staf / Bulan</span>
                <div className="text-2xl font-bold text-foreground">{targetKlienPerStafBulan} <span className="text-xs font-normal text-muted-foreground">klien</span></div>
                <p className="text-[11px] text-muted-foreground">Omset per staf: {formatIDR(targetKlienPerStafBulan * rataTiket)} / bulan.</p>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-primary/10 border-primary/30 shadow-2xs">
              <CardContent className="p-4 space-y-1">
                <span className="text-xs text-primary font-bold">Target Harian per Staf / Hari</span>
                <div className="text-3xl font-extrabold text-primary">
                  {targetKlienPerStafHari} <span className="text-xs font-semibold text-primary/80">klien / hari</span>
                </div>
                <p className="text-[11px] text-primary/80 font-medium">
                  Atau minimal {formatIDR(targetOmsetPerStafHari)} omset / hari / staf.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Practical Checklist for Staff */}
          <div className="p-4 rounded-xl bg-card border border-border space-y-3">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <CheckSquare className="h-4 w-4 text-primary" /> Panduan Briefing Harian Tim Kapster
            </h4>
            <div className="space-y-2 text-xs text-foreground/80">
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/40">
                <span className="font-bold text-primary shrink-0">1.</span>
                <p>Sampaikan pesan: "Hari ini setiap capster cukup melayani minimal <strong>{targetKlienPerStafHari} klien</strong> dengan rata-rata nota {formatIDR(rataTiket)}."</p>
              </div>
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/40">
                <span className="font-bold text-primary shrink-0">2.</span>
                <p>Upselling Layanan: Tambahkan layanan pendamping (contoh: Creambath / Vitamin Hair Treatment) jika transaksi per klien belum mencapai Rp{formatIDR(rataTiket)}.</p>
              </div>
              <div className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/40">
                <span className="font-bold text-primary shrink-0">3.</span>
                <p>Monitor Jam Sibuk: Fokus pengerjaan cepat dan rapi di sore &amp; malam hari (16.00 - 20.00) di mana 70% klien berkunjung.</p>
              </div>
            </div>
          </div>

          {canSave && (
            <div className="flex justify-end pt-2">
              <Button onClick={() => setSaveOpen(true)}>
                <Save className="h-4 w-4 mr-2" /> Simpan Skenario Target Staf
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simpan Skenario Target Staf</DialogTitle>
            <DialogDescription>Beri nama skenario breakdown target staf ini.</DialogDescription>
          </DialogHeader>
          <Input
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="Cth: Target 3 Capster - 5 Klien/Hari"
          />
          <DialogFooter>
            <Button
              disabled={!scenarioName.trim() || createScenario.isPending}
              onClick={() =>
                createScenario.mutate({
                  data: {
                    name: scenarioName.trim(),
                    moduleType: 'target_staf',
                    moduleInput: { targetLabaBulan, biayaTetap, rataTiket, jumlahStaf, hariKerjaStafBulan },
                    resultSnapshot: { targetKlienPerStafHari, targetOmsetPerStafHari, totalKlienBulan },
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
