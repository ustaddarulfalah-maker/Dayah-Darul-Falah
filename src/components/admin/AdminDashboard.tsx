import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  FileSpreadsheet,
  LayoutGrid,
  LogOut,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DAYAH_ASSETS, DAYAH_PROFILE } from '../../data/defaultContent';
import { downloadExcelFile } from '../../lib/excelExport';
import {
  formatReadableFirestoreError,
  initAuthListener,
  logoutGoogle,
  signInWithGoogleWorkspace,
} from '../../lib/firebase';
import {
  fetchDriveSettings,
  fetchRegistrationsAdmin,
} from '../../lib/firestoreService';
import {
  ADMIN_EMAIL,
  type DriveSyncSettings,
  type GalleryItem,
  type ProgramItem,
  type RegistrationRecord,
  type ScheduleItem,
} from '../../types/pesantren';
import { GoogleSignInButton } from '../GoogleSignInButton';
import { AdminContentTab } from './AdminContentTab';
import { AdminDriveTab } from './AdminDriveTab';
import { AdminRegistrationsTab } from './AdminRegistrationsTab';

interface AdminDashboardProps {
  programs: ProgramItem[];
  schedules: ScheduleItem[];
  gallery: GalleryItem[];
  hasDbContent: boolean;
  onRefreshContent: () => Promise<void>;
  onClose: () => void;
}

type AdminTab = 'registrations' | 'drive' | 'content';

export function AdminDashboard({
  programs,
  schedules,
  gallery,
  hasDbContent,
  onRefreshContent,
  onClose,
}: AdminDashboardProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('registrations');
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [driveSettings, setDriveSettings] = useState<DriveSyncSettings | null>(null);

  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    setNotice({ text, tone });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    return initAuthListener(({ user: nextUser, accessToken: nextToken }) => {
      setUser(nextUser);
      setAccessToken(nextToken);
      setIsCheckingAuth(false);
    });
  }, []);

  const isAuthorizedAdmin =
    Boolean(user?.email) &&
    Boolean(user?.emailVerified) &&
    user!.email!.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const loadAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingRegs(true);
    try {
      const [regs, settings] = await Promise.all([
        fetchRegistrationsAdmin(),
        fetchDriveSettings(),
      ]);
      setRegistrations(regs);
      setDriveSettings(settings);
    } catch (err) {
      notify(formatReadableFirestoreError(err), 'error');
    } finally {
      setLoadingRegs(false);
    }
  }, [isAuthorizedAdmin, notify]);

  const loadSettingsOnly = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    try {
      const settings = await fetchDriveSettings();
      setDriveSettings(settings);
    } catch (err) {
      notify(formatReadableFirestoreError(err), 'error');
    }
  }, [isAuthorizedAdmin, notify]);

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAdminData();
    }
  }, [isAuthorizedAdmin, loadAdminData]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const res = await signInWithGoogleWorkspace();
      setUser(res.user);
      setAccessToken(res.accessToken);
      if (res.user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        notify('Berhasil masuk dan terhubung ke Google Drive & Sheets.', 'success');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk dengan Google. Pastikan pop-up browser diizinkan.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutGoogle();
    setUser(null);
    setAccessToken(null);
    setRegistrations([]);
    setDriveSettings(null);
  };

  const handleDownloadExcel = () => {
    if (registrations.length === 0) {
      notify('Belum ada data pendaftar untuk diekspor.', 'error');
      return;
    }
    const name = downloadExcelFile(registrations);
    notify(`File Excel "${name}" berhasil diunduh.`, 'success');
  };

  // Loading auth state
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#E8F5EC] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#0B6637] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-[#234734]">Memeriksa sesi admin...</p>
        </div>
      </div>
    );
  }

  // Signed-out gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#E8F5EC] flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-white border border-[#A9D3B8] rounded-xl p-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#234734] hover:text-[#0B6637] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Website</span>
          </button>

          <div className="flex items-center gap-3.5 mb-5">
            <img
              src={DAYAH_ASSETS.logoDayah}
              alt="Logo Dayah Darul Falah"
              className="w-12 h-12 object-contain"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0A3C22]">Portal Admin</h1>
              <p className="text-xs text-[#3D6650]">{DAYAH_PROFILE.shortName}</p>
            </div>
          </div>

          <p className="text-sm text-[#234734] leading-relaxed mb-6">
            Masuk dengan akun Google resmi Dayah untuk mengelola pendaftaran santri baru, menyinkronkan
            rekap ke <strong>Google Sheets</strong> dan <strong>Excel (.xlsx) di Google Drive</strong>,
            serta memperbarui program, jadwal, dan galeri kegiatan.
          </p>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 mb-4">
              {authError}
            </div>
          )}

          <GoogleSignInButton
            onClick={() => void handleGoogleSignIn()}
            loading={signingIn}
            className="w-full"
          />

          <p className="text-xs text-[#3D6650] mt-5 leading-relaxed">
            Akses admin dibatasi untuk akun terverifikasi pengurus ({ADMIN_EMAIL}).
          </p>
        </div>
      </div>
    );
  }

  // Signed in with non-admin email
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#E8F5EC] flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-white border border-[#A9D3B8] rounded-xl p-8 text-center">
          <img
            src={DAYAH_ASSETS.logoDayah}
            alt="Logo Dayah Darul Falah"
            className="w-14 h-14 object-contain mx-auto mb-4"
            referrerPolicy="no-referrer"
          />
          <h1 className="font-display text-2xl font-bold text-[#0A3C22] mb-2">
            Akses Khusus Pengurus
          </h1>
          <p className="text-sm text-[#234734] leading-relaxed mb-6">
            Anda masuk sebagai <strong>{user.email}</strong>. Dashboard admin hanya dapat diakses
            menggunakan akun resmi pengurus ({ADMIN_EMAIL}).
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#0A3C22] bg-[#D5EDE0] hover:bg-[#BCE0C8] rounded-lg cursor-pointer"
            >
              Kembali ke Website
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg cursor-pointer"
            >
              Ganti Akun
            </button>
          </div>
        </div>
      </div>
    );
  }

  // KPI metrics
  const totalCount = registrations.length;
  const waitingCount = registrations.filter((r) => r.status === 'Menunggu').length;
  const acceptedCount = registrations.filter((r) => r.status === 'Diterima').length;
  const syncedCount = registrations.filter((r) => r.syncedToSheet).length;

  const navItems: { id: AdminTab; label: string; icon: typeof Users }[] = [
    { id: 'registrations', label: 'Data Pendaftar', icon: Users },
    { id: 'drive', label: 'Excel & Google Drive', icon: FileSpreadsheet },
    { id: 'content', label: 'Kelola Konten', icon: LayoutGrid },
  ];

  const activeTitle = navItems.find((n) => n.id === activeTab)?.label || 'Dashboard Admin';

  return (
    <div className="min-h-screen bg-[#E8F5EC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#074224] text-[#D6F0DF] border-r border-white/10">
        <div className="p-6 border-b border-white/10 flex items-center gap-3">
          <img
            src={DAYAH_ASSETS.logoDayah}
            alt="Logo Dayah"
            className="w-9 h-9 object-contain bg-white rounded-lg p-1 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <p className="font-display text-base font-bold text-white truncate">
              {DAYAH_PROFILE.shortName}
            </p>
            <p className="text-xs text-[#AED6BC] truncate">Dashboard Admin</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B6637] text-white'
                    : 'text-[#D5F0DF] hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-2 pb-2">
            <p className="text-xs font-semibold text-white truncate">
              {user.displayName || 'Admin Dayah'}
            </p>
            <p className="text-xs text-[#AED6BC] truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#D6F0DF] hover:bg-white/10 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lihat Website</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#D5F0DF] hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#A9D3B8] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali ke website"
              className="lg:hidden p-1.5 text-[#0A3C22] hover:bg-[#D5EDE0] rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="truncate">
              <p className="text-xs text-[#3D6650] hidden sm:block">Dashboard Admin / {activeTitle}</p>
              <h1 className="text-lg font-bold text-[#0A3C22] truncate">{activeTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="lg:hidden px-3 py-1.5 text-xs font-medium text-[#234734] border border-[#95C7A7] rounded-lg cursor-pointer whitespace-nowrap"
            >
              Keluar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0A3C22] border border-[#95C7A7] hover:border-[#0B6637] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Website</span>
            </button>
          </div>
        </header>

        {/* Mobile Tab Switcher */}
        <div className="lg:hidden bg-white border-b border-[#A9D3B8] px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#0B6637] text-white'
                  : 'text-[#234734] bg-[#D5EDE0]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {notice && (
            <div
              role="status"
              className={`p-3.5 rounded-lg border text-sm font-medium ${
                notice.tone === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-[#D6F0DF] border-[#8BC29E] text-[#0B6637]'
              }`}
            >
              {notice.text}
            </div>
          )}

          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#A9D3B8] rounded-xl p-5">
              <p className="text-xs font-medium text-[#3D6650] mb-1">Total Pendaftar</p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#0A3C22]">
                {totalCount}
              </p>
            </div>
            <div className="bg-white border border-[#A9D3B8] rounded-xl p-5">
              <p className="text-xs font-medium text-[#3D6650] mb-1">Menunggu Verifikasi</p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-amber-700">
                {waitingCount}
              </p>
            </div>
            <div className="bg-white border border-[#A9D3B8] rounded-xl p-5">
              <p className="text-xs font-medium text-[#3D6650] mb-1">Santri Diterima</p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#0B6637]">
                {acceptedCount}
              </p>
            </div>
            <div className="bg-white border border-[#A9D3B8] rounded-xl p-5">
              <p className="text-xs font-medium text-[#3D6650] mb-1">Tersinkron ke Sheet</p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-medium text-[#0A3C22]">
                {syncedCount}
              </p>
            </div>
          </div>

          {activeTab === 'registrations' && (
            <AdminRegistrationsTab
              registrations={registrations}
              programs={programs}
              loading={loadingRegs}
              onRefresh={loadAdminData}
              onDownloadExcel={handleDownloadExcel}
              onNotify={notify}
            />
          )}

          {activeTab === 'drive' && (
            <AdminDriveTab
              accessToken={accessToken}
              driveSettings={driveSettings}
              registrations={registrations}
              onRefreshSettings={loadSettingsOnly}
              onRefreshRegistrations={loadAdminData}
              onReconnectGoogle={handleGoogleSignIn}
              onDownloadExcel={handleDownloadExcel}
              onNotify={notify}
              reconnecting={signingIn}
            />
          )}

          {activeTab === 'content' && (
            <AdminContentTab
              programs={programs}
              schedules={schedules}
              gallery={gallery}
              hasDbContent={hasDbContent}
              onRefreshContent={onRefreshContent}
              onNotify={notify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
