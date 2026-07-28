import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Check,
  Compass,
  MessageCircle,
  Scissors,
  Sparkles,
  TrendingUp,
  HelpCircle,
  Star,
  Zap,
  Shield,
  BarChart,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ValueProposition } from '@/components/value-proposition';
import { DEFAULT_CMS_LANDING, type CMSLandingContent } from '@/lib/cms-types';

const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

const ICON_MAP: Record<string, React.ElementType> = {
  Compass,
  Sparkles,
  TrendingUp,
  Scissors,
  Check,
  MessageCircle,
  HelpCircle,
  Star,
  Zap,
  Shield,
  BarChart,
  Settings,
};

function getIconComponent(name?: string): React.ElementType {
  if (name && ICON_MAP[name]) {
    return ICON_MAP[name];
  }
  return Compass;
}

function buildWaLink(number: string, msg?: string) {
  const cleanNumber = (number || '6285366195381').replace(/[^0-9]/g, '');
  const base = `https://wa.me/${cleanNumber}`;
  return msg ? `${base}?text=${encodeURIComponent(msg)}` : base;
}

export default function HomePage() {
  const [, setLocation] = useLocation();

  const { data: cmsData } = useQuery<CMSLandingContent>({
    queryKey: ['cms-landing'],
    queryFn: async () => {
      const res = await fetch(`${basePath}/api/cms/landing`);
      if (!res.ok) throw new Error('Gagal mengambil data CMS');
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // 5 menit
  });

  const cms = cmsData || DEFAULT_CMS_LANDING;
  const waNumber = cms.waNumber || '6285366195381';

  return (
    <div className="min-h-[100dvh] bg-background" data-testid="page-home">
      <header className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={`${basePath}/logo.svg`} alt={cms.brandName} className="h-9 w-9 rounded-xl" />
          <span className="text-lg font-bold tracking-tight">{cms.brandName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => setLocation('/sign-in')} data-testid="link-sign-in">
            Masuk
          </Button>
          <Button asChild data-testid="link-wa-header">
            <a
              href={buildWaLink(waNumber, `Halo, saya ingin tanya tentang ${cms.brandName}`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-4 w-4 mr-2" /> Hubungi Kami
            </a>
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6">
        {/* Hero */}
        <section className="py-16 md:py-24 text-center flex flex-col items-center gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary font-medium">
            <Compass className="h-4 w-4" /> {cms.heroBadge}
          </span>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-3xl leading-[1.1]">
            {cms.heroTitle}
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl">
            {cms.heroSubtitle}
          </p>
          <div className="flex items-center gap-3 pt-2 flex-wrap justify-center">
            <Button size="lg" onClick={() => setLocation('/sign-in')} data-testid="button-hero-cta">
              {cms.heroCtaText} <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a
                href={buildWaLink(waNumber, `Halo, saya ingin tanya tentang ${cms.brandName}`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4 mr-2" /> {cms.heroWaCtaText}
              </a>
            </Button>
          </div>
        </section>

        <ValueProposition />

        {/* Feature cards */}
        <section className="grid md:grid-cols-3 gap-4 pb-24">
          {cms.features.map((feature) => {
            const IconComp = getIconComponent(feature.icon);
            return (
              <FeatureCard
                key={feature.id || feature.title}
                icon={IconComp}
                title={feature.title}
                description={feature.description}
              />
            );
          })}
        </section>

        {/* Pricing */}
        <section className="pb-24" id="harga">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">{cms.pricingTitle}</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              {cms.pricingSubtitle}
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {cms.pricingPlans.map((plan) => (
              <PricingCard
                key={plan.id || plan.name}
                name={plan.name}
                price={plan.price}
                period={plan.period}
                description={plan.description}
                badge={plan.badge || undefined}
                features={plan.features}
                cta={plan.ctaText}
                ctaHref={buildWaLink(
                  waNumber,
                  `Halo, saya ingin berlangganan ${cms.brandName} paket ${plan.name}`
                )}
                highlighted={plan.highlighted}
              />
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="pb-24">
          <Card className="bg-primary text-primary-foreground overflow-hidden">
            <CardContent className="py-10 px-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <Scissors className="h-10 w-10 opacity-80 shrink-0" />
                <div>
                  <h2 className="text-xl font-semibold">{cms.bannerTitle}</h2>
                  <p className="text-primary-foreground/80 mt-1">
                    {cms.bannerSubtitle}
                  </p>
                </div>
              </div>
              <Button
                variant="secondary"
                size="lg"
                asChild
                data-testid="button-bottom-cta"
              >
                <a
                  href={buildWaLink(waNumber, `Halo, saya ingin tanya tentang ${cms.brandName}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4 mr-2" /> {cms.bannerCtaText}
                </a>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-8 text-sm text-muted-foreground border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>{cms.footerCopyright}</span>
        <a
          href={buildWaLink(waNumber, `Halo, saya ingin tanya tentang ${cms.brandName}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 hover:text-foreground transition-colors"
        >
          <MessageCircle className="h-4 w-4" /> {cms.footerContactText}
        </a>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6 flex flex-col gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}

function PricingCard({
  name,
  price,
  period,
  description,
  features,
  cta,
  ctaHref,
  badge,
  highlighted = false,
}: {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  ctaHref: string;
  badge?: string;
  highlighted?: boolean;
}) {
  return (
    <Card className={highlighted ? 'border-primary shadow-lg ring-1 ring-primary/20' : ''}>
      <CardContent className="pt-6 flex flex-col gap-4 h-full">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-base">{name}</h3>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-bold">{price}</span>
              {period && <span className="text-sm text-muted-foreground">{period}</span>}
            </div>
          </div>
          {badge && <Badge className="bg-primary/10 text-primary hover:bg-primary/10 border-0">{badge}</Badge>}
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        <ul className="flex flex-col gap-2 flex-1">
          {features.map((f, i) => (
            <li key={`${f}-${i}`} className="flex items-start gap-2 text-sm">
              <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              {f}
            </li>
          ))}
        </ul>
        <Button
          className="w-full mt-2"
          variant={highlighted ? 'default' : 'outline'}
          asChild
        >
          <a href={ctaHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-4 w-4 mr-2" />
            {cta}
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
