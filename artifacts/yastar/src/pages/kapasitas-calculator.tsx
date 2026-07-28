import { useState } from 'react';
import { Armchair, Users, Clock, TrendingUp, AlertCircle, CheckCircle2, Sparkles, Save } from 'lucide-react';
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

export default function KapasitasCalculatorPage({ canSave = true, onScenarioSaved }: Props) {
  const [jumlahKursi, setJumlahKursi] = useState(4);
  const [jumlahStaf, setJumlahStaf] = useState(3);
  const [jamBukaPerHari, setJamBukaPerHari] = useState(10);
  const [durasiPerLayanan, setDurasiPerLayanan] = useState(45); // menit
  const [hariOperasional, setHariOperasional] = useState(26); // hari/bulan
  const [rataTiket, setRataTiket] = useState(65000); // Rp/klien
  const [klienAktualRata, setKlienAktualRata] = useState(20); // klien/hari

  const [scenarioName, setScenarioName] = useState('');
  const [saveOpen, setSaveOpen] = useState(false);
  const { toast } = useToast();

  const createScenario = useCreateModuleScenario({
    mutation: {
      onSuccess: () => {
        setSaveOpen(false);
        setScenarioName('');
        toast({ title: 'Skenario Kapasitas Disimpan' });
        if (onScenarioSaved) onScenarioSaved();
      },
      onError: (err: any) => {
        const msg = err?.data?.error || err?.message || 'Terjadi kesalahan saat menyimpan skenario.';
        toast({ title: 'Gagal menyimpan skenario', description: msg, variant: 'destructive' });
      },
    },
  });

  // Kalkulasi
  const totalMenitOperasionalHari = jamBukaPerHari * 60;
  const maxKlienPerKursiHari = Math.floor(totalMenitOperasionalHari / durasiPerLayanan);
  const maxKlienKapasitasKursiHari = maxKlienPerKursiHari * jumlahKursi;

  // Staf bottleneck check
  const maxKlienKapasitasStafHari = maxKlienPerKursiHari * jumlahStaf;
  const maxKlienTeoritisHari = Math.min(maxKlienKapasitasKursiHari, maxKlienKapasitasStafHari);

  const maxKlienBulan = maxKlienTeoritisHari * hariOperasional;
  const maxOmsetBulan = maxKlienBulan * rataTiket;

  const omsetAktualEstimasi = klienAktualRata * hariOperasional * rataTiket;
  const rasioUtilisasi = maxKlienTeoritisHari > 0 ? (klienAktualRata / maxKlienTeoritisHari) * 100 : 0;

  const bottleneck = jumlahStaf < jumlahKursi
    ? `Jumlah Staf (${jumlahStaf}) lebih sedikit dari Kursi (${jumlahKursi}). Ada ${jumlahKursi - jumlahStaf} kursi menganggur saat jam sibuk.`
    : jumlahStaf > jumlahKursi
    ? `Jumlah Staf (${jumlahStaf}) lebih banyak dari Kursi (${jumlahKursi}). Perlu penambahan kursi atau penyesuaian shift.`
    : `Jumlah Staf dan Kursi seimbang (100% fasilitas dapat digunakan bersamaan).`;

  return (
    <div className="space-y-6" data-testid="page-kapasitas-kursi">
      <Card className="border-border shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Armchair className="h-5 w-5 text-primary" />
              Matriks Kapasitas Kursi & Staf Operasional
            </CardTitle>
            <Badge variant="outline" className="text-xs bg-primary/5 text-primary">
              Simulasi Kapasitas Maksimal
            </Badge>
          </div>
          <CardDescription>
            Ukur batas atas kemampuan pengerjaan transaksi salon & barbershop berdasarkan ketersediaan kursi/bed, durasi pengerjaan, dan jumlah tim.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-muted/30 p-4 rounded-xl border border-border/60">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Armchair className="h-3.5 w-3.5 text-primary" /> Jumlah Kursi / Bed Keramas
              </Label>
              <Input
                type="number"
                min={1}
                value={jumlahKursi}
                onChange={(e) => setJumlahKursi(Math.max(1, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-primary" /> Jumlah Kapster / Stylist / Terapis
              </Label>
              <Input
                type="number"
                min={1}
                value={jumlahStaf}
                onChange={(e) => setJumlahStaf(Math.max(1, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" /> Jam Buka Usaha / Hari (Jam)
              </Label>
              <Input
                type="number"
                min={1}
                max={24}
                value={jamBukaPerHari}
                onChange={(e) => setJamBukaPerHari(Math.max(1, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Durasi Rata-rata Service (Menit)</Label>
              <Input
                type="number"
                min={15}
                step={5}
                value={durasiPerLayanan}
                onChange={(e) => setDurasiPerLayanan(Math.max(10, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Hari Buka Bulanan (Hari)</Label>
              <Input
                type="number"
                min={1}
                max={31}
                value={hariOperasional}
                onChange={(e) => setHariOperasional(Math.max(1, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Rata-rata Nota / Klien (Rp)</Label>
              <CurrencyInput
                value={rataTiket}
                onValueChange={setRataTiket}
                className="h-9 text-xs bg-background"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-background border border-border/80 space-y-2">
            <Label className="text-xs font-semibold">Estimasi Klien Aktual Rata-rata saat ini (Klien / Hari)</Label>
            <Input
              type="number"
              min={0}
              value={klienAktualRata}
              onChange={(e) => setKlienAktualRata(Number(e.target.value))}
              className="h-9 text-xs max-w-xs"
            />
          </div>

          {/* Key Output Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-border/80 bg-card shadow-2xs">
              <CardContent className="p-4 space-y-1">
                <span className="text-xs text-muted-foreground font-medium">Batas Maksimal Klien / Hari</span>
                <div className="text-2xl font-bold text-foreground">
                  {maxKlienTeoritisHari} <span className="text-xs font-normal text-muted-foreground">klien/hari</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Max per kursi: {maxKlienPerKursiHari} klien/hari ({durasiPerLayanan} menit/layanan).
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card shadow-2xs">
              <CardContent className="p-4 space-y-1">
                <span className="text-xs text-muted-foreground font-medium">Potensi Omset Maksimal / Bulan</span>
                <div className="text-2xl font-bold text-primary">{formatIDR(maxOmsetBulan)}</div>
                <p className="text-[11px] text-muted-foreground">
                  Asumsi 100% terisi penuh selama {hariOperasional} hari buka.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card shadow-2xs">
              <CardContent className="p-4 space-y-1">
                <span className="text-xs text-muted-foreground font-medium">Tingkat Utilisasi Aktual</span>
                <div className="text-2xl font-bold text-foreground">
                  {rasioUtilisasi.toFixed(1)}%
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Estimasi Omset Aktual: <span className="font-semibold text-foreground">{formatIDR(omsetAktualEstimasi)}</span>
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Analysis & Recommendations */}
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-muted/40 border border-border/80 space-y-2">
              <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500" /> Analisis Kesesuaian Operasional
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{bottleneck}</p>
            </div>

            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
              <h4 className="text-xs font-bold text-primary flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4" /> Rekomendasi Optimalisasi Kapasitas
              </h4>
              <ul className="text-xs text-foreground/80 space-y-1.5 list-disc list-inside">
                {rasioUtilisasi < 50 && (
                  <li>
                    Utilisasi masih di bawah 50%. Jalankan promosi happy-hour pada jam sepi (10.00 - 14.00) untuk memanfaatkan jam menganggur.
                  </li>
                )}
                {rasioUtilisasi >= 80 && (
                  <li>
                    Utilisasi hampir penuh (&gt;80%). Pertimbangkan menambah staf/kursi atau menaikkan harga tiket rata-rata untuk menaikkan margin tanpa menambah jam kerja.
                  </li>
                )}
                {jumlahStaf < jumlahKursi && (
                  <li>
                    Sewa/rekrut 1 staf tambahan untuk mengoperasikan kursi yang menganggur saat jam sibuk akhir pekan.
                  </li>
                )}
                <li>
                  Jaga ketersediaan perlengkapan harian agar durasi persiapan antar klien tidak melebihi 5-10 menit.
                </li>
              </ul>
            </div>
          </div>

          {canSave && (
            <div className="flex justify-end pt-2">
              <Button onClick={() => setSaveOpen(true)}>
                <Save className="h-4 w-4 mr-2" /> Simpan Skenario Kapasitas
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Simpan Skenario Kapasitas</DialogTitle>
            <DialogDescription>Masukkan nama untuk menyimpan hasil analisis kapasitas kursi & staf ini.</DialogDescription>
          </DialogHeader>
          <Input
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="Contoh: Kapasitas 4 Kursi + 3 Staf (Eksisting)"
          />
          <DialogFooter>
            <Button
              disabled={!scenarioName.trim() || createScenario.isPending}
              onClick={() =>
                createScenario.mutate({
                  data: {
                    name: scenarioName.trim(),
                    moduleType: 'kapasitas_kursi',
                    moduleInput: { jumlahKursi, jumlahStaf, jamBukaPerHari, durasiPerLayanan, rataTiket },
                    resultSnapshot: { maxKlienTeoritisHari, maxOmsetBulan, rasioUtilisasi },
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
