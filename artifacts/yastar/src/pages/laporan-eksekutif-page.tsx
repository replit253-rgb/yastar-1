import { useState } from 'react';
import { FileText, Printer, Copy, Check, Share2, Building2, TrendingUp, ShieldCheck, Sparkles, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CurrencyInput } from '@/components/currency-input';
import { formatIDR } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export default function LaporanEksekutifPage() {
  const [namaUsaha, setNamaUsaha] = useState('Yastar Barber & Salon Studio');
  const [namaPemilik, setNamaPemilik] = useState('Bapak/Ibu Owner');
  const [targetLaba, setTargetLaba] = useState(15000000);
  const [biayaTetap, setBiayaTetap] = useState(12000000);
  const [rataTiket, setRataTiket] = useState(60000);
  const [jumlahStaf, setJumlahStaf] = useState(3);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const totalOmsetDibutuhkan = targetLaba + biayaTetap;
  const totalKlienBulan = rataTiket > 0 ? Math.ceil(totalOmsetDibutuhkan / rataTiket) : 0;
  const klienHari = Math.ceil(totalKlienBulan / 26);
  const klienHariPerStaf = jumlahStaf > 0 ? Math.ceil(klienHari / jumlahStaf) : 0;
  const marginLaba = totalOmsetDibutuhkan > 0 ? (targetLaba / totalOmsetDibutuhkan) * 100 : 0;

  const summaryText = `
*=== LAPORAN RINGKASAN EKSEKUTIF YASTAR ===*
*Nama Usaha:* ${namaUsaha}
*Pemilik:* ${namaPemilik}
*Tanggal:* ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}

🎯 *1. TARGET KEUANGAN*
• Target Laba Bersih: *${formatIDR(targetLaba)}/bln*
• Biaya Tetap Operasional: ${formatIDR(biayaTetap)}
• Total Omset Diperlukan: *${formatIDR(totalOmsetDibutuhkan)}*
• Margin Laba Bersih: *${marginLaba.toFixed(1)}%*

👥 *2. TARGET OPERASIONAL & STAF*
• Rata-rata Tiket Layanan: ${formatIDR(rataTiket)}
• Target Klien Bulanan: *${totalKlienBulan} Klien*
• Target Klien Harian Usaha: *${klienHari} Klien/hari*
• Target Harian Per Staf (${jumlahStaf} Staf): *${klienHariPerStaf} Klien/staf/hari*

📌 *3. REKOMENDASI KEPUTUSAN*
• Jaga biaya tetap agar tidak membengkak di atas ${formatIDR(biayaTetap)}.
• Setiap kapster/stylist wajib melayani minimal *${klienHariPerStaf} transaksi/hari*.
• Dorong add-on (creambath/vitamin) untuk mengunci tiket di ${formatIDR(rataTiket)}.
  `.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    toast({ title: 'Ringkasan disalin ke clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const encodedText = encodeURIComponent(summaryText);
    window.open(`https://wa.me/?text=${encodedText}`, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" data-testid="page-laporan-eksekutif">
      <Card className="border-border shadow-xs print:shadow-none print:border-none">
        <CardHeader className="print:hidden">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Laporan &amp; Ringkasan Keputusan Eksekutif
              </CardTitle>
              <CardDescription>
                Cetak atau salin ringkasan laporan hasil simulasi keputusan bisnis untuk dibagikan ke partner usaha, investor, atau tim manajemen.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-300/60 hover:bg-emerald-500/20" onClick={handleWhatsAppShare}>
                <MessageCircle className="h-4 w-4 mr-1.5" /> Kirim via WhatsApp
              </Button>
              <Button size="sm" variant="outline" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4 mr-1.5 text-emerald-600" /> : <Copy className="h-4 w-4 mr-1.5" />}
                {copied ? 'Tersalin' : 'Salin Teks'}
              </Button>
              <Button size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-1.5" /> Cetak Laporan
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-muted/30 p-4 rounded-xl border border-border/60 print:hidden">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nama Usaha / Salon</Label>
              <Input
                value={namaUsaha}
                onChange={(e) => setNamaUsaha(e.target.value)}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nama Pemilik / Manager</Label>
              <Input
                value={namaPemilik}
                onChange={(e) => setNamaPemilik(e.target.value)}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Target Laba Bersih (Rp)</Label>
              <CurrencyInput
                value={targetLaba}
                onValueChange={setTargetLaba}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Biaya Tetap Bulanan (Rp)</Label>
              <CurrencyInput
                value={biayaTetap}
                onValueChange={setBiayaTetap}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Rata-rata Nota / Tiket (Rp)</Label>
              <CurrencyInput
                value={rataTiket}
                onValueChange={setRataTiket}
                className="h-9 text-xs bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Jumlah Staf Operasional</Label>
              <Input
                type="number"
                min={1}
                value={jumlahStaf}
                onChange={(e) => setJumlahStaf(Math.max(1, Number(e.target.value)))}
                className="h-9 text-xs bg-background"
              />
            </div>
          </div>

          {/* Formatted Printable Preview Sheet */}
          <div className="p-6 md:p-8 rounded-2xl bg-card border border-border space-y-6 print:border-none print:p-0">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-foreground">{namaUsaha}</h2>
                <p className="text-xs text-muted-foreground">Laporan Keputusan Strategis &amp; Simulasi Keuangan</p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">{namaPemilik}</p>
                <p>{new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[11px] text-muted-foreground font-medium block">Target Laba Bersih</span>
                <span className="text-lg font-bold text-primary">{formatIDR(targetLaba)}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[11px] text-muted-foreground font-medium block">Total Omset Wajib</span>
                <span className="text-lg font-bold text-foreground">{formatIDR(totalOmsetDibutuhkan)}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[11px] text-muted-foreground font-medium block">Net Profit Margin</span>
                <span className="text-lg font-bold text-foreground">{marginLaba.toFixed(1)}%</span>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[11px] text-muted-foreground font-medium block">Kuota Klien Harian / Staf</span>
                <span className="text-lg font-bold text-primary">{klienHariPerStaf} Klien / Hari</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-foreground">Detail Matriks &amp; Rencana Tindakan Operasional</h3>
              <div className="p-4 rounded-xl bg-muted/20 border border-border text-xs space-y-2">
                <p>1. Untuk menghasilkan laba bersih <strong>{formatIDR(targetLaba)}</strong> per bulan, usaha wajib mengumpulkan omset minimal <strong>{formatIDR(totalOmsetDibutuhkan)}</strong>.</p>
                <p>2. Dengan rata-rata tiket <strong>{formatIDR(rataTiket)}</strong>, dibutuhkan <strong>{totalKlienBulan} transaksi</strong> per bulan (rata-rata <strong>{klienHari} transaksi/hari</strong> di seluruh usaha).</p>
                <p>3. Dengan <strong>{jumlahStaf} staf operasional</strong>, masing-masing staf wajib melayani minimal <strong>{klienHariPerStaf} klien/hari</strong>.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs space-y-1.5">
              <span className="font-bold text-primary flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" /> Catatan Verifikasi Pemilik
              </span>
              <p className="text-muted-foreground leading-relaxed">
                Laporan ini disusun menggunakan mesin kalkulasi Yastar Business Decision Engine. Seluruh asumsi berdasarkan operasional 26 hari kerja per bulan.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
