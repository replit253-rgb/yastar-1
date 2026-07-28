import { useState } from 'react';
import { Tag, Star, DollarSign, HelpCircle, AlertOctagon, Plus, Trash2, TrendingUp, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CurrencyInput } from '@/components/currency-input';
import { formatIDR } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

interface MenuItem {
  id: string;
  nama: string;
  hargaJual: number;
  hpp: number;
  estimasiVolumeBulan: number;
}

export default function MatriksMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { id: 'm1', nama: 'Potong Rambut (Cukur)', hargaJual: 45000, hpp: 8000, estimasiVolumeBulan: 250 },
    { id: 'm2', nama: 'Creambath Anti-Dandruff', hargaJual: 90000, hpp: 25000, estimasiVolumeBulan: 60 },
    { id: 'm3', nama: 'Hair Coloring (Cat Rambut)', hargaJual: 250000, hpp: 80000, estimasiVolumeBulan: 25 },
    { id: 'm4', nama: 'Smoothing / Hair Straigtening', hargaJual: 350000, hpp: 110000, estimasiVolumeBulan: 15 },
  ]);

  const addMenuItem = () => {
    const newId = `m${Date.now()}`;
    setMenuItems([
      ...menuItems,
      { id: newId, nama: 'Layanan Baru', hargaJual: 50000, hpp: 15000, estimasiVolumeBulan: 30 },
    ]);
  };

  const updateMenuItem = (id: string, field: keyof MenuItem, val: any) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const removeMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Threshold calculations
  const totalVolume = menuItems.reduce((acc, item) => acc + item.estimasiVolumeBulan, 0);
  const avgVolume = menuItems.length > 0 ? totalVolume / menuItems.length : 0;

  const calculatedItems = menuItems.map((item) => {
    const marginRp = item.hargaJual - item.hpp;
    const marginPersen = item.hargaJual > 0 ? (marginRp / item.hargaJual) * 100 : 0;
    const totalProfitBulan = marginRp * item.estimasiVolumeBulan;

    let category: 'STAR' | 'CASH_COW' | 'QUESTION' | 'DOG' = 'STAR';
    const isHighMargin = marginPersen >= 55;
    const isHighVolume = item.estimasiVolumeBulan >= avgVolume;

    if (isHighMargin && isHighVolume) category = 'STAR';
    else if (!isHighMargin && isHighVolume) category = 'CASH_COW';
    else if (isHighMargin && !isHighVolume) category = 'QUESTION';
    else category = 'DOG';

    return { ...item, marginRp, marginPersen, totalProfitBulan, category };
  });

  return (
    <div className="space-y-6" data-testid="page-matriks-menu">
      <Card className="border-border shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-primary" />
                Matriks Layanan &amp; Analisis Margin Menu (BCG Matrix)
              </CardTitle>
              <CardDescription>
                Kelompokkan daftar menu salon/barbershop ke dalam Stars, Cash Cows, Question Marks, dan Dogs untuk optimasi promosi &amp; penetapan harga.
              </CardDescription>
            </div>
            <Button size="sm" onClick={addMenuItem} variant="outline">
              <Plus className="h-4 w-4 mr-1.5" /> Tambah Menu Layanan
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                  <th className="p-2.5">Nama Layanan</th>
                  <th className="p-2.5">Harga Jual (Rp)</th>
                  <th className="p-2.5">HPP Bahan (Rp)</th>
                  <th className="p-2.5">Volume (Klien/Bln)</th>
                  <th className="p-2.5">Margin (%)</th>
                  <th className="p-2.5">Total Profit/Bln</th>
                  <th className="p-2.5">Kategori Matrix</th>
                  <th className="p-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {calculatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/20">
                    <td className="p-2.5">
                      <Input
                        value={item.nama}
                        onChange={(e) => updateMenuItem(item.id, 'nama', e.target.value)}
                        className="h-8 text-xs font-medium"
                      />
                    </td>
                    <td className="p-2.5">
                      <CurrencyInput
                        value={item.hargaJual}
                        onValueChange={(v) => updateMenuItem(item.id, 'hargaJual', v)}
                        className="h-8 text-xs w-28"
                      />
                    </td>
                    <td className="p-2.5">
                      <CurrencyInput
                        value={item.hpp}
                        onValueChange={(v) => updateMenuItem(item.id, 'hpp', v)}
                        className="h-8 text-xs w-28"
                      />
                    </td>
                    <td className="p-2.5">
                      <Input
                        type="number"
                        min={0}
                        value={item.estimasiVolumeBulan}
                        onChange={(e) => updateMenuItem(item.id, 'estimasiVolumeBulan', Number(e.target.value))}
                        className="h-8 text-xs w-20"
                      />
                    </td>
                    <td className="p-2.5 font-bold text-foreground">
                      {item.marginPersen.toFixed(1)}%
                    </td>
                    <td className="p-2.5 font-bold text-primary">
                      {formatIDR(item.totalProfitBulan)}
                    </td>
                    <td className="p-2.5">
                      {item.category === 'STAR' && (
                        <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300 text-[10px]">
                          <Star className="h-3 w-3 mr-1 fill-amber-500" /> STAR (Tinggi Margin & Vol)
                        </Badge>
                      )}
                      {item.category === 'CASH_COW' && (
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300 text-[10px]">
                          <DollarSign className="h-3 w-3 mr-1" /> CASH COW (Vol Tinggi)
                        </Badge>
                      )}
                      {item.category === 'QUESTION' && (
                        <Badge className="bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-300 text-[10px]">
                          <HelpCircle className="h-3 w-3 mr-1" /> QUESTION (Margin Tinggi)
                        </Badge>
                      )}
                      {item.category === 'DOG' && (
                        <Badge variant="outline" className="bg-rose-500/10 text-rose-600 border-rose-200 text-[10px]">
                          <AlertOctagon className="h-3 w-3 mr-1" /> DOG (Perlu Ditingkatkan)
                        </Badge>
                      )}
                    </td>
                    <td className="p-2.5 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => removeMenuItem(item.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Matrix Recommendation Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-300 space-y-1.5">
              <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-500" /> Layanan STAR (Laba Utama)
              </h4>
              <p className="text-xs text-amber-900/80 dark:text-amber-200 leading-relaxed">
                Pertahankan kualitas dan jadikan sebagai menu rekomendasi utama di meja kasir/poster usaha.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-300 space-y-1.5">
              <h4 className="text-xs font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4" /> Layanan QUESTION MARK (Potensi Besar)
              </h4>
              <p className="text-xs text-sky-900/80 dark:text-sky-200 leading-relaxed">
                Margin sangat tinggi tetapi volume masih rendah. Dorong dengan bundling bersama layanan Cash Cow.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
