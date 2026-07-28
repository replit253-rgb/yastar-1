import { useState } from 'react';
import { Layers, ArrowRightLeft, Check, Plus, Trash2, TrendingUp, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CurrencyInput } from '@/components/currency-input';
import { formatIDR } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { useListScenarios } from '@workspace/api-client-react';

interface ScenarioComparisonItem {
  id: string;
  name: string;
  targetOmset: number;
  biayaTetap: number;
  biayaVariabel: number;
  labaBersih: number;
  bepKlien: number;
  rataNota: number;
}

export default function KomparasiScenariosPage() {
  const { data: savedScenarios } = useListScenarios();

  const [comparisons, setComparisons] = useState<ScenarioComparisonItem[]>([
    {
      id: 'sc1',
      name: 'Skenario A (Eksisting)',
      targetOmset: 35000000,
      biayaTetap: 12000000,
      biayaVariabel: 8000000,
      labaBersih: 15000000,
      bepKlien: 340,
      rataNota: 50000,
    },
    {
      id: 'sc2',
      name: 'Skenario B (Naikkan Harga 15%)',
      targetOmset: 42000000,
      biayaTetap: 12000000,
      biayaVariabel: 9000000,
      labaBersih: 21000000,
      bepKlien: 300,
      rataNota: 60000,
    },
  ]);

  const addComparison = () => {
    if (comparisons.length >= 3) return;
    const newId = `sc${Date.now()}`;
    setComparisons([
      ...comparisons,
      {
        id: newId,
        name: `Skenario C (Opsi ${comparisons.length + 1})`,
        targetOmset: 50000000,
        biayaTetap: 15000000,
        biayaVariabel: 10000000,
        labaBersih: 25000000,
        bepKlien: 380,
        rataNota: 65000,
      },
    ]);
  };

  const updateItem = (id: string, field: keyof ScenarioComparisonItem, value: any) => {
    setComparisons((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        if (field === 'targetOmset' || field === 'biayaTetap' || field === 'biayaVariabel') {
          updated.labaBersih = Math.max(0, updated.targetOmset - (updated.biayaTetap + updated.biayaVariabel));
        }
        return updated;
      })
    );
  };

  const removeItem = (id: string) => {
    if (comparisons.length <= 1) return;
    setComparisons((prev) => prev.filter((item) => item.id !== id));
  };

  const base = comparisons[0];

  return (
    <div className="space-y-6" data-testid="page-komparasi-skenario">
      <Card className="border-border shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5 text-primary" />
                Perbandingan Skenario Side-by-Side (A/B Matrix)
              </CardTitle>
              <CardDescription>
                Bandingkan hingga 3 opsi strategi bisnis secara langsung untuk melihat mana yang paling menguntungkan.
              </CardDescription>
            </div>
            {comparisons.length < 3 && (
              <Button size="sm" onClick={addComparison} variant="outline">
                <Plus className="h-4 w-4 mr-1.5" /> Tambah Skenario Uji
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {comparisons.map((sc, index) => {
              const deltaLaba = base ? sc.labaBersih - base.labaBersih : 0;
              const margin = sc.targetOmset > 0 ? (sc.labaBersih / sc.targetOmset) * 100 : 0;

              return (
                <Card key={sc.id} className="border-border/80 shadow-2xs relative">
                  <CardHeader className="pb-3 border-b border-border/50">
                    <div className="flex items-center justify-between gap-2">
                      <Input
                        value={sc.name}
                        onChange={(e) => updateItem(sc.id, 'name', e.target.value)}
                        className="font-bold text-sm h-8 bg-transparent border-dashed hover:border-border"
                      />
                      {comparisons.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                          onClick={() => removeItem(sc.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 space-y-4 text-xs">
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-muted-foreground">Target Omset Bulanan (Rp)</Label>
                      <CurrencyInput
                        value={sc.targetOmset}
                        onValueChange={(val) => updateItem(sc.id, 'targetOmset', val)}
                        className="h-8 text-xs bg-background"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-muted-foreground">Biaya Tetap Bulanan (Rp)</Label>
                      <CurrencyInput
                        value={sc.biayaTetap}
                        onValueChange={(val) => updateItem(sc.id, 'biayaTetap', val)}
                        className="h-8 text-xs bg-background"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-muted-foreground">Biaya Variabel / HPP Total (Rp)</Label>
                      <CurrencyInput
                        value={sc.biayaVariabel}
                        onValueChange={(val) => updateItem(sc.id, 'biayaVariabel', val)}
                        className="h-8 text-xs bg-background"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-muted-foreground">Rata-rata Nota / Tiket Klien (Rp)</Label>
                      <CurrencyInput
                        value={sc.rataNota}
                        onValueChange={(val) => updateItem(sc.id, 'rataNota', val)}
                        className="h-8 text-xs bg-background"
                      />
                    </div>

                    <div className="pt-2 border-t border-border/60 space-y-2">
                      <div className="flex items-baseline justify-between">
                        <span className="text-muted-foreground">Laba Bersih Estimasi:</span>
                        <span className="font-bold text-sm text-primary">{formatIDR(sc.labaBersih)}</span>
                      </div>

                      <div className="flex items-baseline justify-between text-[11px]">
                        <span className="text-muted-foreground">Net Margin (%):</span>
                        <span className="font-semibold text-foreground">{margin.toFixed(1)}%</span>
                      </div>

                      {index > 0 && base && (
                        <div className="p-2 rounded bg-muted/50 text-[11px] space-y-1">
                          <div className="flex justify-between">
                            <span>Selisih Laba vs Base:</span>
                            <span
                              className={`font-bold ${
                                deltaLaba > 0 ? 'text-emerald-600' : deltaLaba < 0 ? 'text-rose-600' : 'text-foreground'
                              }`}
                            >
                              {deltaLaba >= 0 ? '+' : ''}
                              {formatIDR(deltaLaba)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
            <h4 className="text-xs font-bold text-primary flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4" /> Kesimpulan Komparasi Strategi
            </h4>
            <p className="text-xs text-foreground/80 leading-relaxed">
              Memilih strategi dengan rasio laba bersih terbesar belum tentu yang terbaik jika membutuhkan lonjakan transaksi melebihi kapasitas operasional tim. Pastikan estimasi BEP Klien realistis dicapai oleh staf Anda.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
