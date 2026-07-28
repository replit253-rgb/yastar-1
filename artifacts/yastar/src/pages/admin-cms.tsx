import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Save,
  RotateCcw,
  ExternalLink,
  Plus,
  Trash2,
  Sparkles,
  Layout,
  Layers,
  CreditCard,
  PhoneCall,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { DEFAULT_CMS_LANDING, type CMSLandingContent, type CMSFeatureItem, type CMSPricingPlan } from '@/lib/cms-types';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

export default function AdminCmsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<CMSLandingContent>(DEFAULT_CMS_LANDING);
  const [isDirty, setIsDirty] = useState(false);

  // Fetch CMS Landing Page content
  const { data: serverData, isLoading } = useQuery<CMSLandingContent>({
    queryKey: ['cms-landing-admin'],
    queryFn: async () => {
      const res = await fetch(`${basePath}/api/cms/landing`);
      if (!res.ok) throw new Error('Gagal mengambil data CMS');
      return res.json();
    },
  });

  // Populate local form state when serverData arrives
  useEffect(() => {
    if (serverData) {
      setFormData(serverData);
    }
  }, [serverData]);

  // Mutation to save CMS content
  const saveMutation = useMutation({
    mutationFn: async (payload: CMSLandingContent) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('yastar_admin_token') : null;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['x-admin-token'] = token;
      }

      const res = await fetch(`${basePath}/api/cms/landing`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Gagal menyimpan data CMS');
      }

      return res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Pengaturan CMS Berhasil Disimpan',
        description: 'Konten di halaman utama (Home) telah diperbarui secara langsung.',
      });
      setIsDirty(false);
      queryClient.invalidateQueries({ queryKey: ['cms-landing'] });
      queryClient.invalidateQueries({ queryKey: ['cms-landing-admin'] });
    },
    onError: (err: Error) => {
      toast({
        title: 'Gagal Menyimpan',
        description: err.message,
        variant: 'destructive',
      });
    },
  });

  function updateField<K extends keyof CMSLandingContent>(key: K, value: CMSLandingContent[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  }

  function handleResetDefault() {
    setFormData(DEFAULT_CMS_LANDING);
    setIsDirty(true);
    toast({
      title: 'Kembali ke Default',
      description: 'Form telah diisi dengan konten awal standar Yastar. Klik simpan untuk menerapkan.',
    });
  }

  // Features helper
  function updateFeature(index: number, field: keyof CMSFeatureItem, val: string) {
    const updated = [...formData.features];
    updated[index] = { ...updated[index], [field]: val };
    updateField('features', updated);
  }

  function addFeature() {
    const newFeature: CMSFeatureItem = {
      id: `f_${Date.now()}`,
      icon: 'Compass',
      title: 'Fitur Baru',
      description: 'Deskripsi fitur baru yang dapat membantu pengguna.',
    };
    updateField('features', [...formData.features, newFeature]);
  }

  function removeFeature(index: number) {
    if (formData.features.length <= 1) {
      toast({ title: 'Minimal 1 Fitur', description: 'Halaman membutuhkan setidaknya 1 fitur.' });
      return;
    }
    const updated = formData.features.filter((_, i) => i !== index);
    updateField('features', updated);
  }

  // Pricing helper
  function updatePricingPlan(index: number, field: keyof CMSPricingPlan, val: any) {
    const updated = [...formData.pricingPlans];
    updated[index] = { ...updated[index], [field]: val };
    updateField('pricingPlans', updated);
  }

  function updatePricingFeatureItem(planIndex: number, featureIndex: number, text: string) {
    const updatedPlans = [...formData.pricingPlans];
    const plan = { ...updatedPlans[planIndex] };
    const featuresList = [...plan.features];
    featuresList[featureIndex] = text;
    plan.features = featuresList;
    updatedPlans[planIndex] = plan;
    updateField('pricingPlans', updatedPlans);
  }

  function addPricingFeatureItem(planIndex: number) {
    const updatedPlans = [...formData.pricingPlans];
    const plan = { ...updatedPlans[planIndex] };
    plan.features = [...plan.features, 'Poin fitur baru'];
    updatedPlans[planIndex] = plan;
    updateField('pricingPlans', updatedPlans);
  }

  function removePricingFeatureItem(planIndex: number, featureIndex: number) {
    const updatedPlans = [...formData.pricingPlans];
    const plan = { ...updatedPlans[planIndex] };
    if (plan.features.length <= 1) {
      toast({ title: 'Minimal 1 Poin', description: 'Paket membutuhkan setidaknya 1 poin fitur.' });
      return;
    }
    plan.features = plan.features.filter((_, i) => i !== featureIndex);
    updatedPlans[planIndex] = plan;
    updateField('pricingPlans', updatedPlans);
  }

  return (
    <div className="px-3 sm:px-6 py-5 max-w-[1600px] w-full mx-auto flex flex-col gap-6" data-testid="page-admin-cms">
      {/* Top Title & Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">CMS Landing Page</h1>
            {isDirty && (
              <span className="text-xs bg-amber-500/15 text-amber-700 dark:text-amber-400 font-medium px-2 py-0.5 rounded-full border border-amber-300">
                Ada Perubahan Belum Disimpan
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola teks, harga, nomor WhatsApp, dan konten yang tampil di halaman utama publik (`/`).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" asChild>
            <a href="/" target="_blank" rel="noopener noreferrer" data-testid="button-preview-home">
              <ExternalLink className="h-4 w-4 mr-2" /> Lihat Halaman Utama
            </a>
          </Button>

          <Button variant="ghost" size="sm" onClick={handleResetDefault} data-testid="button-reset-cms">
            <RotateCcw className="h-4 w-4 mr-2" /> Reset Default
          </Button>

          <Button
            size="sm"
            onClick={() => saveMutation.mutate(formData)}
            disabled={saveMutation.isPending}
            data-testid="button-save-cms"
          >
            {saveMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Menyimpan...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" /> Simpan Perubahan
              </>
            )}
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Card className="py-16 flex flex-col items-center justify-center text-center">
          <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
          <p className="text-sm text-muted-foreground">Memuat data CMS Landing Page...</p>
        </Card>
      ) : (
        <Tabs defaultValue="hero" className="w-full">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="hero" className="flex items-center gap-2">
              <Layout className="h-4 w-4" /> Branding & Hero
            </TabsTrigger>
            <TabsTrigger value="features" className="flex items-center gap-2">
              <Layers className="h-4 w-4" /> Fitur Utama
            </TabsTrigger>
            <TabsTrigger value="pricing" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Paket Harga
            </TabsTrigger>
            <TabsTrigger value="footer" className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4" /> Banner & Footer
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: BRANDING & HERO */}
          <TabsContent value="hero" className="mt-6 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Branding & Kontak Utama</CardTitle>
                <CardDescription>Atur nama brand aplikasi dan nomor WhatsApp rujukan.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="brandName">Nama Brand / Aplikasi</Label>
                  <Input
                    id="brandName"
                    value={formData.brandName}
                    onChange={(e) => updateField('brandName', e.target.value)}
                    placeholder="Yastar"
                    data-testid="input-cms-brand-name"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="waNumber">Nomor WhatsApp Admin (Format Internasional)</Label>
                  <Input
                    id="waNumber"
                    value={formData.waNumber}
                    onChange={(e) => updateField('waNumber', e.target.value)}
                    placeholder="6285366195381"
                    data-testid="input-cms-wa-number"
                  />
                  <p className="text-xs text-muted-foreground">Gunakan kode negara tanpa tanda +, contoh: 6285366195381</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Seksi Hero (Atas)</CardTitle>
                <CardDescription>Teks utama yang pertama kali dilihat oleh pengunjung.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="heroBadge">Teks Badge Atas</Label>
                  <Input
                    id="heroBadge"
                    value={formData.heroBadge}
                    onChange={(e) => updateField('heroBadge', e.target.value)}
                    placeholder="Kalkulator Bisnis Terbalik"
                    data-testid="input-cms-hero-badge"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="heroTitle">Judul Utama Hero (Headline)</Label>
                  <Input
                    id="heroTitle"
                    value={formData.heroTitle}
                    onChange={(e) => updateField('heroTitle', e.target.value)}
                    placeholder="Mulai dari laba yang kamu mau, temukan jalannya."
                    data-testid="input-cms-hero-title"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="heroSubtitle">Deskripsi Hero (Sub-headline)</Label>
                  <Textarea
                    id="heroSubtitle"
                    rows={3}
                    value={formData.heroSubtitle}
                    onChange={(e) => updateField('heroSubtitle', e.target.value)}
                    placeholder="Penjelasan ringkas fungsi aplikasi Yastar..."
                    data-testid="input-cms-hero-subtitle"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4 pt-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="heroCtaText">Teks Tombol Utama (CTA 1)</Label>
                    <Input
                      id="heroCtaText"
                      value={formData.heroCtaText}
                      onChange={(e) => updateField('heroCtaText', e.target.value)}
                      placeholder="Masuk & Hitung Sekarang"
                      data-testid="input-cms-hero-cta"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="heroWaCtaText">Teks Tombol WhatsApp (CTA 2)</Label>
                    <Input
                      id="heroWaCtaText"
                      value={formData.heroWaCtaText}
                      onChange={(e) => updateField('heroWaCtaText', e.target.value)}
                      placeholder="Tanya via WhatsApp"
                      data-testid="input-cms-hero-wa-cta"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: FITUR UTAMA */}
          <TabsContent value="features" className="mt-6 flex flex-col gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Daftar Fitur Utama</CardTitle>
                  <CardDescription>Kartu penjelasan keunggulan Yastar di halaman utama.</CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={addFeature} data-testid="button-add-cms-feature">
                  <Plus className="h-4 w-4 mr-1" /> Tambah Fitur
                </Button>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="featuresTitle">Judul Seksi Fitur (Opsional)</Label>
                  <Input
                    id="featuresTitle"
                    value={formData.featuresTitle || ''}
                    onChange={(e) => updateField('featuresTitle', e.target.value)}
                    placeholder="Fitur Utama Yastar"
                    data-testid="input-cms-features-title"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {formData.features.map((feature, index) => (
                    <Card key={feature.id || index} className="border border-border">
                      <CardContent className="p-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted-foreground">Kartu Fitur #{index + 1}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => removeFeature(index)}
                            data-testid={`button-delete-feature-${index}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <Label className="text-xs">Ikon Fitur</Label>
                          <Input
                            className="h-8 text-xs"
                            value={feature.icon}
                            onChange={(e) => updateFeature(index, 'icon', e.target.value)}
                            placeholder="Compass, Sparkles, TrendingUp, Scissors, Star"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <Label className="text-xs">Judul Fitur</Label>
                          <Input
                            className="h-8 text-xs font-medium"
                            value={feature.title}
                            onChange={(e) => updateFeature(index, 'title', e.target.value)}
                            placeholder="Target Terbalik"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <Label className="text-xs">Deskripsi Fitur</Label>
                          <Textarea
                            className="text-xs"
                            rows={3}
                            value={feature.description}
                            onChange={(e) => updateFeature(index, 'description', e.target.value)}
                            placeholder="Penjelasan fitur..."
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: PAKET HARGA */}
          <TabsContent value="pricing" className="mt-6 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Judul Seksi Harga</CardTitle>
                <CardDescription>Pengaturan judul dan deskripsi penawaran paket harga.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="pricingTitle">Judul Seksi Harga</Label>
                  <Input
                    id="pricingTitle"
                    value={formData.pricingTitle}
                    onChange={(e) => updateField('pricingTitle', e.target.value)}
                    placeholder="Harga yang Sepadan dengan Keputusannya"
                    data-testid="input-cms-pricing-title"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="pricingSubtitle">Deskripsi Seksi Harga</Label>
                  <Textarea
                    id="pricingSubtitle"
                    rows={2}
                    value={formData.pricingSubtitle}
                    onChange={(e) => updateField('pricingSubtitle', e.target.value)}
                    placeholder="Penjelasan skema pembayaran paket..."
                    data-testid="input-cms-pricing-subtitle"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-3 gap-6">
              {formData.pricingPlans.map((plan, planIdx) => (
                <Card key={plan.id || planIdx} className={plan.highlighted ? 'border-primary ring-1 ring-primary/20' : ''}>
                  <CardHeader className="p-4 pb-2 border-b border-border">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-bold">Paket {planIdx + 1}: {plan.name}</CardTitle>
                      <div className="flex items-center gap-1.5">
                        <Label className="text-[11px]">Sorot (Popular)</Label>
                        <Switch
                          checked={!!plan.highlighted}
                          onCheckedChange={(val) => updatePricingPlan(planIdx, 'highlighted', val)}
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 flex flex-col gap-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex flex-col gap-1">
                        <Label className="text-xs">Nama Paket</Label>
                        <Input
                          className="h-8 text-xs font-semibold"
                          value={plan.name}
                          onChange={(e) => updatePricingPlan(planIdx, 'name', e.target.value)}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <Label className="text-xs">Harga</Label>
                        <Input
                          className="h-8 text-xs font-bold"
                          value={plan.price}
                          onChange={(e) => updatePricingPlan(planIdx, 'price', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex flex-col gap-1">
                        <Label className="text-xs">Periode (mis: /bulan)</Label>
                        <Input
                          className="h-8 text-xs"
                          value={plan.period || ''}
                          onChange={(e) => updatePricingPlan(planIdx, 'period', e.target.value)}
                          placeholder="/bulan"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <Label className="text-xs">Label Badge (Opsional)</Label>
                        <Input
                          className="h-8 text-xs"
                          value={plan.badge || ''}
                          onChange={(e) => updatePricingPlan(planIdx, 'badge', e.target.value || null)}
                          placeholder="Populer"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1">
                      <Label className="text-xs">Deskripsi Singkat</Label>
                      <Textarea
                        className="text-xs"
                        rows={2}
                        value={plan.description}
                        onChange={(e) => updatePricingPlan(planIdx, 'description', e.target.value)}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <Label className="text-xs">Teks Tombol CTA</Label>
                      <Input
                        className="h-8 text-xs"
                        value={plan.ctaText}
                        onChange={(e) => updatePricingPlan(planIdx, 'ctaText', e.target.value)}
                      />
                    </div>

                    <div className="flex flex-col gap-2 pt-2 border-t border-border">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-medium">Fitur Terkandung ({plan.features.length})</Label>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-[11px] px-2 text-primary"
                          onClick={() => addPricingFeatureItem(planIdx)}
                        >
                          + Tambah Poin
                        </Button>
                      </div>

                      <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
                        {plan.features.map((featText, featIdx) => (
                          <div key={featIdx} className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                            <Input
                              className="h-7 text-xs flex-1"
                              value={featText}
                              onChange={(e) => updatePricingFeatureItem(planIdx, featIdx, e.target.value)}
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                              onClick={() => removePricingFeatureItem(planIdx, featIdx)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 4: BANNER & FOOTER */}
          <TabsContent value="footer" className="mt-6 flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Banner Bawah (Penutup)</CardTitle>
                <CardDescription>Kartu ajakan bertindak sebelum bagian footer bawah.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="bannerTitle">Judul Banner Bawah</Label>
                  <Input
                    id="bannerTitle"
                    value={formData.bannerTitle}
                    onChange={(e) => updateField('bannerTitle', e.target.value)}
                    placeholder="Dibuat khusus untuk pemilik usaha jasa kecantikan"
                    data-testid="input-cms-banner-title"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="bannerSubtitle">Deskripsi Banner Bawah</Label>
                  <Textarea
                    id="bannerSubtitle"
                    rows={2}
                    value={formData.bannerSubtitle}
                    onChange={(e) => updateField('bannerSubtitle', e.target.value)}
                    placeholder="Salon, barbershop, nail studio, dan spa..."
                    data-testid="input-cms-banner-subtitle"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="bannerCtaText">Teks Tombol Banner</Label>
                  <Input
                    id="bannerCtaText"
                    value={formData.bannerCtaText}
                    onChange={(e) => updateField('bannerCtaText', e.target.value)}
                    placeholder="Hubungi via WhatsApp"
                    data-testid="input-cms-banner-cta"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Footer Bawah</CardTitle>
                <CardDescription>Teks hak cipta dan label kontak bawah.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="footerCopyright">Teks Hak Cipta (Copyright)</Label>
                  <Input
                    id="footerCopyright"
                    value={formData.footerCopyright}
                    onChange={(e) => updateField('footerCopyright', e.target.value)}
                    placeholder="© 2026 Yastar. Semua hak dilindungi."
                    data-testid="input-cms-footer-copyright"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="footerContactText">Teks Kontak Footer</Label>
                  <Input
                    id="footerContactText"
                    value={formData.footerContactText}
                    onChange={(e) => updateField('footerContactText', e.target.value)}
                    placeholder="Hubungi: 0853-6619-5381"
                    data-testid="input-cms-footer-contact"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
