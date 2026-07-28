import React from 'react';
import { Scissors, Sparkles, Stethoscope, Flower2, Store, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { BusinessType, ReverseTargetInput } from '@workspace/api-client-react';

export interface IndustryPreset {
  id: string;
  name: string;
  businessType: BusinessType;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeColor: string;
  input: ReverseTargetInput;
  hppPreset?: {
    serviceName: string;
    targetPrice: number;
    items: Array<{ name: string; costPerUnit: number; quantity: number; unit: string }>;
  };
}

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  {
    id: 'barbershop',
    name: 'Barbershop Gentleman',
    businessType: 'barbershop',
    description: '2 Barber, potong + grooming, biaya operasional terjangkau.',
    icon: Scissors,
    badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    input: {
      businessType: 'barbershop',
      employeeCount: 2,
      workingDaysPerMonth: 26,
      workingHoursPerDay: 9,
      fixedCosts: 8_500_000,
      targetProfit: 12_000_000,
      commissionModel: 'flat',
      commissionConfig: { flatPercent: 35 },
      services: [
        { name: 'Potong & Cuci Rambut', price: 60_000, durationMinutes: 35 },
        { name: 'Grooming Complete + Shave', price: 110_000, durationMinutes: 50 },
        { name: 'Hair Color Gentleman', price: 150_000, durationMinutes: 60 },
      ],
    },
    hppPreset: {
      serviceName: 'Potong & Grooming Complete',
      targetPrice: 110000,
      items: [
        { name: 'Pomade & Styling Paste', costPerUnit: 150, quantity: 1, unit: 'pemakaian' },
        { name: 'Shampoo & Conditioner', costPerUnit: 2500, quantity: 1, unit: 'porsi' },
        { name: 'Silet Cukur Disposable', costPerUnit: 3000, quantity: 1, unit: 'pcs' },
        { name: 'Tisu Neck Ruffle & Aftershave', costPerUnit: 1500, quantity: 1, unit: 'set' },
      ],
    },
  },
  {
    id: 'salon',
    name: 'Salon Kecantikan & Hair',
    businessType: 'salon',
    description: '4 Stylist, potong, creambath, coloring, treatment lengkap.',
    icon: Sparkles,
    badgeColor: 'bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/20',
    input: {
      businessType: 'salon',
      employeeCount: 4,
      workingDaysPerMonth: 24,
      workingHoursPerDay: 8,
      fixedCosts: 18_000_000,
      targetProfit: 25_000_000,
      commissionModel: 'flat',
      commissionConfig: { flatPercent: 30 },
      services: [
        { name: 'Haircut & Blow Dry', price: 120_000, durationMinutes: 45 },
        { name: 'Creambath Premium Spa', price: 160_000, durationMinutes: 60 },
        { name: 'Coloring / Balayage', price: 480_000, durationMinutes: 120 },
      ],
    },
    hppPreset: {
      serviceName: 'Coloring Balayage Premium',
      targetPrice: 480000,
      items: [
        { name: 'Krim Cat Warna & Developer', costPerUnit: 65000, quantity: 1, unit: 'tube' },
        { name: 'Bleaching Powder', costPerUnit: 25000, quantity: 1, unit: 'porsi' },
        { name: 'Serum Proteksi Rambut Olaplex', costPerUnit: 35000, quantity: 1, unit: 'ampul' },
        { name: 'Sarung Tangan & Foil', costPerUnit: 5000, quantity: 1, unit: 'set' },
      ],
    },
  },
  {
    id: 'clinic',
    name: 'Klinik Kecantikan & Aesthetic',
    businessType: 'clinic',
    description: '1 Dokter + 3 Beautician, facial laser, skin booster, chemical peel.',
    icon: Stethoscope,
    badgeColor: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20',
    input: {
      businessType: 'clinic',
      employeeCount: 4,
      workingDaysPerMonth: 26,
      workingHoursPerDay: 8,
      fixedCosts: 38_000_000,
      targetProfit: 55_000_000,
      commissionModel: 'flat',
      commissionConfig: { flatPercent: 20 },
      services: [
        { name: 'Acne Medical Facial', price: 350_000, durationMinutes: 50 },
        { name: 'Laser Glow & Brightening', price: 650_000, durationMinutes: 60 },
        { name: 'Skin Booster Treatment', price: 1_250_000, durationMinutes: 60 },
      ],
    },
    hppPreset: {
      serviceName: 'Laser Glow & Brightening Facial',
      targetPrice: 650000,
      items: [
        { name: 'Krim Anestesi Lokal', costPerUnit: 20000, quantity: 1, unit: 'gram' },
        { name: 'Gel Laser Transparan', costPerUnit: 10000, quantity: 1, unit: 'porsi' },
        { name: 'Masker Peel-off Collagen', costPerUnit: 25000, quantity: 1, unit: 'sachet' },
        { name: 'Jarum & Syringe Disposable', costPerUnit: 8000, quantity: 1, unit: 'set' },
      ],
    },
  },
  {
    id: 'spa',
    name: 'Spa & Nails Studio',
    businessType: 'other',
    description: '3 Terapis, full body massage, manicure pedicure, eyelash.',
    icon: Flower2,
    badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    input: {
      businessType: 'other',
      employeeCount: 3,
      workingDaysPerMonth: 26,
      workingHoursPerDay: 9,
      fixedCosts: 14_000_000,
      targetProfit: 20_000_000,
      commissionModel: 'flat',
      commissionConfig: { flatPercent: 30 },
      services: [
        { name: 'Aroma Body Massage 90 Menit', price: 210_000, durationMinutes: 90 },
        { name: 'Gel Manicure & Pedicure', price: 180_000, durationMinutes: 60 },
        { name: 'Eyelash Extension Natural', price: 220_000, durationMinutes: 75 },
      ],
    },
    hppPreset: {
      serviceName: 'Aroma Body Massage 90 Menit',
      targetPrice: 210000,
      items: [
        { name: 'Minyak Aromaterapi Essential', costPerUnit: 15000, quantity: 1, unit: 'porsi' },
        { name: 'Kain Alas Sekali Pakai & Bed Sheet', costPerUnit: 8000, quantity: 1, unit: 'set' },
        { name: 'Handuk & Lulur Rempah', costPerUnit: 12000, quantity: 1, unit: 'porsi' },
      ],
    },
  },
  {
    id: 'retail',
    name: 'Retail & UMKM Jasa',
    businessType: 'other',
    description: '2 Staf operasional, jasa jahit/laundry/service, harga fleksibel.',
    icon: Store,
    badgeColor: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
    input: {
      businessType: 'other',
      employeeCount: 2,
      workingDaysPerMonth: 26,
      workingHoursPerDay: 8,
      fixedCosts: 7_500_000,
      targetProfit: 10_000_000,
      commissionModel: 'flat',
      commissionConfig: { flatPercent: 25 },
      services: [
        { name: 'Jasa Paket Reguler', price: 75_000, durationMinutes: 30 },
        { name: 'Jasa Express Service', price: 125_000, durationMinutes: 45 },
      ],
    },
    hppPreset: {
      serviceName: 'Jasa Paket Reguler',
      targetPrice: 75000,
      items: [
        { name: 'Bahan Baku Dasar', costPerUnit: 20000, quantity: 1, unit: 'set' },
        { name: 'Kemasan & Kantong Premium', costPerUnit: 4000, quantity: 1, unit: 'pcs' },
      ],
    },
  },
];

interface Props {
  onSelectPreset: (preset: IndustryPreset) => void;
  activePresetId?: string;
  title?: string;
  subtitle?: string;
}

export function IndustryTemplatePicker({
  onSelectPreset,
  activePresetId,
  title = 'Gunakan Template Preset Industri',
  subtitle = 'Pilih bidang usaha Anda untuk mengisi parameter angka realistis secara otomatis.',
}: Props) {
  return (
    <div className="p-4 rounded-2xl bg-card border border-border shadow-xs space-y-3" data-testid="industry-template-picker">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <BookmarkCheck className="h-4 w-4 text-primary" />
            {title}
          </h4>
          <p className="text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {INDUSTRY_PRESETS.map((preset) => {
          const Icon = preset.icon;
          const isActive = activePresetId === preset.id;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-full group ${
                isActive
                  ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                  : 'border-border/70 hover:border-primary/50 hover:bg-accent/40'
              }`}
              data-testid={`preset-button-${preset.id}`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className={`p-1.5 rounded-lg border text-xs font-medium ${preset.badgeColor}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {isActive && (
                    <Badge variant="default" className="text-[9px] px-1.5 py-0 h-4">
                      Aktif
                    </Badge>
                  )}
                </div>

                <div className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors">
                  {preset.name}
                </div>
                <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight">
                  {preset.description}
                </p>
              </div>

              <div className="mt-2 text-[10px] font-medium text-primary flex items-center gap-1">
                Gunakan Preset &rarr;
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
