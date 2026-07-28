import { Redirect, useParams, useLocation } from 'wouter';
import { useGetMyAccount } from '@workspace/api-client-react';
import { useOwnerAuth } from '@/lib/ownerAuth';
import { useQueryClient } from '@tanstack/react-query';
import PortalLayout, { isModuleAllowed } from '@/components/portal-layout';
import { Lock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Calculator pages
import BerandaPage from '@/pages/beranda';
import CalculatorPage from '@/pages/calculator';
import HppCalculatorPage from '@/pages/hpp-calculator';
import BepUsahaCalculatorPage from '@/pages/bep-usaha-calculator';
import HargaJualCalculatorPage from '@/pages/harga-jual-calculator';
import PajakCalculatorPage from '@/pages/pajak-calculator';
import EkspansiCalculatorPage from '@/pages/ekspansi-calculator';
import PinjamanCalculatorPage from '@/pages/pinjaman-calculator';
import BundlingCalculatorPage from '@/pages/bundling-calculator';
import BenchmarkPage from '@/pages/benchmark-page';
import KomisiCalculatorPage from '@/pages/komisi-calculator';
import AiAdvisorPage from '@/pages/ai-advisor-page';
import KapasitasCalculatorPage from '@/pages/kapasitas-calculator';
import KomparasiScenariosPage from '@/pages/komparasi-scenarios';
import TargetStafCalculatorPage from '@/pages/target-staf-calculator';
import MatriksMenuPage from '@/pages/matriks-menu-page';
import KetahananKasCalculatorPage from '@/pages/ketahanan-kas-calculator';
import LaporanEksekutifPage from '@/pages/laporan-eksekutif-page';
import ScenariosPage from '@/pages/scenarios';

const VALID_MODULES = new Set([
  'beranda',
  'target-mundur',
  'hpp',
  'bep-usaha',
  'harga-jual',
  'bundling',
  'komisi',
  'benchmark',
  'ai-advisor',
  'pajak',
  'ekspansi',
  'pinjaman',
  'kapasitas-kursi',
  'komparasi-skenario',
  'target-staf',
  'matriks-menu',
  'ketahanan-kas',
  'laporan-eksekutif',
  'skenario',
]);

export default function UserPortalPage() {
  const { session } = useOwnerAuth();
  const params = useParams<{ module?: string }>();
  const module = params.module ?? 'beranda';
  const qc = useQueryClient();
  const [, navigate] = useLocation();

  const { data: account, refetch } = useGetMyAccount();

  if (!session?.authenticated) return <Redirect to="/" />;

  // Default: redirect to beranda
  if (!params.module) return <Redirect to="/user-portal/beranda" />;

  // Unknown module → beranda
  if (!VALID_MODULES.has(module)) return <Redirect to="/user-portal/beranda" />;

  const canSave = account
    ? account.scenarioLimit === null || account.scenarioCount < account.scenarioLimit
    : true;

  function onScenarioSaved() {
    refetch();
    qc.invalidateQueries({ queryKey: ['/api/scenarios'] });
  }

  const isAllowed = isModuleAllowed(module, account);

  return (
    <PortalLayout activeModule={module} account={account}>
      <div className="px-3 sm:px-6 py-5 max-w-[1600px] w-full mx-auto">
        {!isAllowed ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-4 max-w-lg mx-auto mt-12 shadow-xs">
            <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Lock className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-foreground">Fitur Khusus User Berbayar</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Modul ini hanya dapat diakses oleh pengguna dengan role <strong>User Berbayar</strong>. Silakan lakukan upgrade akun untuk membuka seluruh modul simulasi bisnis.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
              <Button variant="outline" size="sm" onClick={() => navigate('/user-portal/beranda')}>
                <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Kembali ke Beranda
              </Button>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white" asChild>
                <a
                  href="https://wa.me/?text=Halo%2C%20saya%20ingin%20upgrade%20ke%20User%20Berbayar%20Yastar"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Upgrade Ke User Berbayar
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {module === 'beranda' && (
              <BerandaPage account={account} />
            )}
            {module === 'target-mundur' && (
              <CalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'hpp' && (
              <HppCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'bep-usaha' && (
              <BepUsahaCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'harga-jual' && (
              <HargaJualCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'bundling' && (
              <BundlingCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'komisi' && (
              <KomisiCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'benchmark' && (
              <BenchmarkPage />
            )}
            {module === 'ai-advisor' && (
              <AiAdvisorPage />
            )}
            {module === 'pajak' && (
              <PajakCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'ekspansi' && (
              <EkspansiCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'pinjaman' && (
              <PinjamanCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'kapasitas-kursi' && (
              <KapasitasCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'komparasi-skenario' && (
              <KomparasiScenariosPage />
            )}
            {module === 'target-staf' && (
              <TargetStafCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'matriks-menu' && (
              <MatriksMenuPage />
            )}
            {module === 'ketahanan-kas' && (
              <KetahananKasCalculatorPage canSave={canSave} onScenarioSaved={onScenarioSaved} />
            )}
            {module === 'laporan-eksekutif' && (
              <LaporanEksekutifPage />
            )}
            {module === 'skenario' && (
              <ScenariosPage />
            )}
          </>
        )}
      </div>
    </PortalLayout>
  );
}
