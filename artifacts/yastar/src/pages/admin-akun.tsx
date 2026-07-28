import { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import {
  getGetAdminAccountQueryKey,
  useCreateAdminAccount,
  useGetAdminAccount,
  useListAdminAccounts,
  useUpdateAdminAccount,
  type ModuleAccess,
  type Tier,
} from '@workspace/api-client-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { formatDate, TIER_LABELS } from '@/lib/format';

const MODULE_LABELS: Record<keyof ModuleAccess, string> = {
  target_mundur: 'Target Profit → Klien',
  break_even_karyawan: 'BEP Karyawan',
  hpp: 'Hitung HPP',
  harga_jual: 'Uji Harga Jual',
  bep_usaha: 'Titik Impas Usaha',
  ekspansi: 'Kelayakan Cabang',
  pinjaman: 'Simulasi Pinjaman',
  pajak: 'Estimasi Pajak',
};

const MODULE_KEYS = Object.keys(MODULE_LABELS) as Array<keyof ModuleAccess>;

const DEFAULT_MODULE_ACCESS: Record<Tier, ModuleAccess> = {
  free: { target_mundur: true, break_even_karyawan: true, hpp: true, harga_jual: false, bep_usaha: false, ekspansi: false, pinjaman: false, pajak: false },
  starter: { target_mundur: true, break_even_karyawan: true, hpp: true, harga_jual: true, bep_usaha: true, ekspansi: false, pinjaman: false, pajak: true },
  professional: { target_mundur: true, break_even_karyawan: true, hpp: true, harga_jual: true, bep_usaha: true, ekspansi: true, pinjaman: true, pajak: true },
};

export default function AdminAkunPage() {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const { toast } = useToast();

  const { data: accounts = [], isLoading, refetch: refetchList } = useListAdminAccounts({
    search: search || undefined,
  });
  const { data: detail, refetch: refetchDetail } = useGetAdminAccount(selectedId ?? 0, {
    query: {
      queryKey: getGetAdminAccountQueryKey(selectedId ?? 0),
      enabled: selectedId !== null,
    },
  });

  const updateAccount = useUpdateAdminAccount({
    mutation: {
      onSuccess: () => {
        toast({ title: 'Akun diperbarui' });
        refetchDetail();
        refetchList();
      },
      onError: () => toast({ title: 'Gagal memperbarui akun', variant: 'destructive' }),
    },
  });

  const currentModuleAccess: ModuleAccess = (detail?.moduleAccess as ModuleAccess | null | undefined) ?? DEFAULT_MODULE_ACCESS[(detail?.tier as Tier) ?? 'free'];

  function toggleModule(key: keyof ModuleAccess, val: boolean) {
    if (!detail) return;
    const updated = { ...currentModuleAccess, [key]: val };
    updateAccount.mutate({ id: detail.id, data: { moduleAccess: updated } });
  }

  return (
    <div className="px-3 sm:px-6 py-5 max-w-[1600px] w-full mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">Manajemen Akun</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Kelola akun pemilik usaha, atur paket, dan akses modul per akun.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Daftar Akun</CardTitle>
              <Button size="sm" onClick={() => setShowCreateDialog(true)} data-testid="button-create-account">
                <Plus className="h-4 w-4 mr-1.5" /> Buat Akun
              </Button>
            </div>
            <div className="relative mt-2">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Cari berdasarkan email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-admin-search"
              />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground text-sm">Memuat...</p>
            ) : (
              <Table data-testid="table-admin-accounts">
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Paket</TableHead>
                    <TableHead>Skenario</TableHead>
                    <TableHead>Kadaluarsa</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.map((account) => (
                    <TableRow
                      key={account.id}
                      className={`cursor-pointer ${selectedId === account.id ? 'bg-muted/50' : ''}`}
                      onClick={() => setSelectedId(account.id)}
                      data-testid={`row-admin-account-${account.id}`}
                    >
                      <TableCell>{account.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{TIER_LABELS[account.tier]}</Badge>
                      </TableCell>
                      <TableCell>
                        {account.scenarioCount}
                        {account.scenarioLimit !== null ? ` / ${account.scenarioLimit}` : ''}
                      </TableCell>
                      <TableCell>{formatDate(account.packageExpiresAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Detail Akun</CardTitle>
            </CardHeader>
            <CardContent>
              {!detail ? (
                <p className="text-sm text-muted-foreground">Pilih akun dari daftar untuk melihat detail.</p>
              ) : (
                <DetailContent detail={detail} updateAccount={updateAccount} />
              )}
            </CardContent>
          </Card>

          {detail && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Akses Modul</CardTitle>
                <p className="text-xs text-muted-foreground">Override akses modul per akun. Mengubah paket akan mereset ke default tier.</p>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {MODULE_KEYS.map((key) => (
                    <div key={key} className="flex items-center justify-between">
                      <Label className="text-sm font-normal">{MODULE_LABELS[key]}</Label>
                      <Switch
                        checked={currentModuleAccess[key] ?? false}
                        onCheckedChange={(v) => toggleModule(key, v)}
                        disabled={updateAccount.isPending}
                        data-testid={`switch-module-${key}`}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <CreateAccountDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCreated={(id) => {
          refetchList();
          setSelectedId(id);
          setShowCreateDialog(false);
        }}
      />
    </div>
  );
}

function DetailContent({ detail, updateAccount }: { detail: any; updateAccount: any }) {
  const { toast } = useToast();
  const [newPassword, setNewPassword] = useState('');

  return (
    <div className="flex flex-col gap-4" data-testid="panel-account-detail">
      <div>
        <p className="font-medium">{detail.email}</p>
        {detail.businessName && <p className="text-sm text-muted-foreground">{detail.businessName}</p>}
        <p className="text-xs text-muted-foreground mt-0.5">Terdaftar {formatDate(detail.createdAt)}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs">Kategori Role / Paket User</Label>
        <Select
          value={detail.tier === 'free' ? 'free' : 'professional'}
          onValueChange={(v) =>
            updateAccount.mutate({ id: detail.id, data: { tier: v as Tier } })
          }
        >
          <SelectTrigger data-testid="select-admin-tier">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="free">User Gratis (Free Tier)</SelectItem>
            <SelectItem value="professional">User Berbayar (Pro / Berlangganan)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs">Batas Skenario (kosongkan = tanpa batas)</Label>
        <Input
          type="number"
          min={0}
          defaultValue={detail.scenarioLimit ?? ''}
          placeholder="Tanpa batas"
          key={`sl-${detail.id}`}
          onBlur={(e) =>
            updateAccount.mutate({
              id: detail.id,
              data: { scenarioLimit: e.target.value === '' ? null : Number(e.target.value) },
            })
          }
          data-testid="input-admin-scenario-limit"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-xs">Tanggal Kadaluarsa Paket</Label>
        <Input
          type="date"
          key={`exp-${detail.id}`}
          defaultValue={detail.packageExpiresAt?.slice(0, 10) ?? ''}
          onBlur={(e) =>
            updateAccount.mutate({
              id: detail.id,
              data: {
                packageExpiresAt: e.target.value
                  ? new Date(e.target.value).toISOString()
                  : null,
              },
            })
          }
          data-testid="input-admin-expires-at"
        />
      </div>

      <div className="flex flex-col gap-1.5 pt-2 border-t border-border">
        <Label className="text-xs font-medium">Ubah Kata Sandi / Password Akun</Label>
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Kata sandi baru"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            data-testid="input-admin-new-password"
          />
          <Button
            size="sm"
            disabled={!newPassword.trim() || updateAccount.isPending}
            onClick={() => {
              updateAccount.mutate({
                id: detail.id,
                data: { password: newPassword.trim() } as any,
              });
              setNewPassword('');
              toast({ title: 'Kata sandi akun berhasil diperbarui' });
            }}
            data-testid="button-save-new-password"
          >
            Simpan Sandi
          </Button>
        </div>
      </div>

      <div>
        <Label className="text-xs mb-2 block">Riwayat Perubahan</Label>
        <div className="flex flex-col gap-2 max-h-36 overflow-y-auto">
          {detail.history.length === 0 && (
            <p className="text-xs text-muted-foreground">Belum ada riwayat.</p>
          )}
          {detail.history.map((entry: any) => (
            <div key={entry.id} className="text-xs border border-border rounded-md p-2" data-testid={`row-history-${entry.id}`}>
              <p>{TIER_LABELS[entry.previousTier as Tier]} → {TIER_LABELS[entry.newTier as Tier]}</p>
              {entry.note && <p className="text-muted-foreground mt-0.5">{entry.note}</p>}
              <p className="text-muted-foreground mt-0.5">{formatDate(entry.createdAt)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CreateAccountDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: (id: number) => void;
}) {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('123456');
  const [businessName, setBusinessName] = useState('');
  const [tier, setTier] = useState<Tier>('free');
  const [scenarioLimit, setScenarioLimit] = useState<string>('2');
  const [expiresAt, setExpiresAt] = useState('');

  const createAccount = useCreateAdminAccount({
    mutation: {
      onSuccess: (data: any) => {
        const createdPwd = data.password || password || '123456';
        toast({
          title: `Akun ${data.email} berhasil dibuat!`,
          description: `Kata sandi login: ${createdPwd}`,
        });
        onCreated(data.id);
        setEmail('');
        setPassword('123456');
        setBusinessName('');
        setTier('free');
        setScenarioLimit('2');
        setExpiresAt('');
      },
      onError: (err: any) => {
        const msg = err?.data?.error || err?.message || 'Gagal membuat akun';
        toast({ title: 'Gagal membuat akun', description: msg, variant: 'destructive' });
      },
    },
  });

  function handleSubmit() {
    if (!email.trim()) return;
    createAccount.mutate({
      data: {
        email: email.trim(),
        password: password.trim() || '123456',
        businessName: businessName.trim() || null,
        tier,
        scenarioLimit: scenarioLimit === '' ? null : Number(scenarioLimit),
        exportEnabled: tier !== 'free',
        benchmarkAccess: tier === 'professional',
        moduleAccess: DEFAULT_MODULE_ACCESS[tier],
        packageExpiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        packageStartedAt: expiresAt ? new Date().toISOString() : null,
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-create-account">
        <DialogHeader>
          <DialogTitle>Buat Akun Pelanggan Baru</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Email <span className="text-destructive">*</span></Label>
            <Input type="email" placeholder="owner@salon.com" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} data-testid="input-create-email" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Kata Sandi / Password <span className="text-destructive">*</span></Label>
            <Input type="text" placeholder="Default: 123456" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="input-create-password" />
            <p className="text-[11px] text-muted-foreground">Sandi ini dapat digunakan pemilik usaha untuk masuk ke portal.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Nama Usaha</Label>
            <Input placeholder="Salon Cantik Jakarta" value={businessName} onChange={(e) => setBusinessName(e.target.value)} data-testid="input-create-business-name" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Role / Paket User</Label>
            <Select value={tier === 'free' ? 'free' : 'professional'} onValueChange={(v) => setTier(v as Tier)}>
              <SelectTrigger data-testid="select-create-tier"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="free">User Gratis</SelectItem>
                <SelectItem value="professional">User Berbayar</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Batas Skenario (kosongkan = tanpa batas)</Label>
            <Input type="number" min={0} value={scenarioLimit} onChange={(e) => setScenarioLimit(e.target.value)} placeholder="Tanpa batas" data-testid="input-create-scenario-limit" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Tanggal Kadaluarsa Paket</Label>
            <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} data-testid="input-create-expires-at" />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}><X className="h-4 w-4 mr-1.5" /> Batal</Button>
          <Button onClick={handleSubmit} disabled={!email.trim() || createAccount.isPending} data-testid="button-confirm-create-account">
            {createAccount.isPending ? 'Menyimpan...' : 'Buat Akun'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
