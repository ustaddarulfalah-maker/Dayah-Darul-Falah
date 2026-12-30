import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  createRecapSpreadsheet,
  deleteDriveFile,
  ensureDriveFolder,
  GoogleApiAuthError,
  listDriveFolderFiles,
  syncRegistrationsToGoogleSheet,
  uploadExcelBackupToDrive,
} from '../../lib/googleWorkspace';
import {
  markRegistrationsSynced,
  saveDriveSettings,
} from '../../lib/firestoreService';
import type {
  DriveFileItem,
  DriveSyncSettings,
  RegistrationRecord,
} from '../../types/pesantren';
import { ConfirmDialog } from '../ConfirmDialog';
import { GoogleSignInButton } from '../GoogleSignInButton';

interface AdminDriveTabProps {
  accessToken: string | null;
  driveSettings: DriveSyncSettings | null;
  registrations: RegistrationRecord[];
  onRefreshSettings: () => Promise<void>;
  onRefreshRegistrations: () => Promise<void>;
  onReconnectGoogle: () => Promise<void>;
  onDownloadExcel: () => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
  reconnecting: boolean;
}

type ConfirmAction =
  | { type: 'sync' }
  | { type: 'upload_excel' }
  | { type: 'delete_file'; file: DriveFileItem }
  | null;

export function AdminDriveTab({
  accessToken,
  driveSettings,
  registrations,
  onRefreshSettings,
  onRefreshRegistrations,
  onReconnectGoogle,
  onDownloadExcel,
  onNotify,
  reconnecting,
}: AdminDriveTabProps) {
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [working, setWorking] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const loadFiles = useCallback(async () => {
    if (!accessToken || !driveSettings?.folderId) return;
    setLoadingFiles(true);
    try {
      const files = await listDriveFolderFiles(accessToken, driveSettings.folderId);
      setDriveFiles(files);
    } catch (err) {
      if (err instanceof GoogleApiAuthError) {
        onNotify(err.message, 'error');
      }
    } finally {
      setLoadingFiles(false);
    }
  }, [accessToken, driveSettings?.folderId, onNotify]);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  const handleSetupFolderAndSheet = async () => {
    if (!accessToken) {
      onNotify('Hubungkan ulang akun Google terlebih dahulu.', 'error');
      return;
    }
    setWorking(true);
    try {
      const folder = await ensureDriveFolder(accessToken, driveSettings?.folderId);
      const sheet = await createRecapSpreadsheet(accessToken, folder.folderId);
      const next: DriveSyncSettings = {
        spreadsheetId: sheet.spreadsheetId,
        spreadsheetUrl: sheet.spreadsheetUrl,
        spreadsheetTitle: sheet.spreadsheetTitle,
        folderId: folder.folderId,
        folderUrl: folder.folderUrl,
        lastSyncedAt: driveSettings?.lastSyncedAt || '',
        lastExcelBackupUrl: driveSettings?.lastExcelBackupUrl || '',
        lastExcelBackupName: driveSettings?.lastExcelBackupName || '',
      };
      await saveDriveSettings(next);
      await onRefreshSettings();
      onNotify('Folder Google Drive dan Spreadsheet rekap berhasil dibuat.', 'success');
      if (registrations.length > 0) {
        const result = await syncRegistrationsToGoogleSheet(
          accessToken,
          sheet.spreadsheetId,
          registrations
        );
        await saveDriveSettings({ ...next, lastSyncedAt: result.syncedAt });
        await markRegistrationsSynced(registrations.map((r) => r.id));
        await onRefreshSettings();
        await onRefreshRegistrations();
      }
      const files = await listDriveFolderFiles(accessToken, folder.folderId);
      setDriveFiles(files);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal membuat spreadsheet di Google Drive.', 'error');
    } finally {
      setWorking(false);
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction || !accessToken) return;
    setWorking(true);
    try {
      if (confirmAction.type === 'sync') {
        if (!driveSettings?.spreadsheetId) return;
        const result = await syncRegistrationsToGoogleSheet(
          accessToken,
          driveSettings.spreadsheetId,
          registrations
        );
        await saveDriveSettings({
          ...driveSettings,
          lastSyncedAt: result.syncedAt,
        });
        await markRegistrationsSynced(registrations.map((r) => r.id));
        await onRefreshSettings();
        await onRefreshRegistrations();
        await loadFiles();
        onNotify(`${result.rowCount} data pendaftar berhasil disinkronkan ke Google Sheets.`, 'success');
      } else if (confirmAction.type === 'upload_excel') {
        const folder = await ensureDriveFolder(accessToken, driveSettings?.folderId);
        const uploaded = await uploadExcelBackupToDrive(accessToken, folder.folderId, registrations);
        await saveDriveSettings({
          spreadsheetId: driveSettings?.spreadsheetId || '',
          spreadsheetUrl: driveSettings?.spreadsheetUrl || '',
          spreadsheetTitle: driveSettings?.spreadsheetTitle || '',
          folderId: folder.folderId,
          folderUrl: folder.folderUrl,
          lastSyncedAt: driveSettings?.lastSyncedAt || '',
          lastExcelBackupUrl: uploaded.webViewLink,
          lastExcelBackupName: uploaded.fileName,
        });
        await onRefreshSettings();
        const files = await listDriveFolderFiles(accessToken, folder.folderId);
        setDriveFiles(files);
        onNotify(`Berkas Excel "${uploaded.fileName}" tersimpan di Google Drive.`, 'success');
      } else if (confirmAction.type === 'delete_file') {
        await deleteDriveFile(accessToken, confirmAction.file.id);
        await loadFiles();
        onNotify(`Berkas "${confirmAction.file.name}" dihapus dari Google Drive.`, 'success');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Operasi Google Drive gagal.', 'error');
    } finally {
      setWorking(false);
      setConfirmAction(null);
    }
  };

  const formattedLastSync = driveSettings?.lastSyncedAt
    ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(driveSettings.lastSyncedAt)
      )
    : 'Belum pernah disinkronkan';

  return (
    <div className="space-y-6">
      {/* Reconnect Banner if token is not active in memory */}
      {!accessToken && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-amber-900 mb-1">
              Sesi Izin Google Drive &amp; Sheets Perlu Dihubungkan
            </h3>
            <p className="text-xs sm:text-sm text-amber-800/90 leading-relaxed">
              Demi keamanan, akses Google Drive dan Sheets hanya disimpan selama sesi aktif. Klik
              tombol di samping untuk menghubungkan kembali akun Google Anda.
            </p>
          </div>
          <GoogleSignInButton
            onClick={() => void onReconnectGoogle()}
            loading={reconnecting}
            label="Hubungkan Google Drive"
            className="shrink-0"
          />
        </div>
      )}

      {/* Two main integration cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Google Sheets Sync */}
        <div className="bg-white border border-[#A9D3B8] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-[#D6F0DF] text-[#0B6637] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#0A3C22]">Rekap Google Sheets</h3>
                <p className="text-xs text-[#3D6650]">Tersimpan otomatis di folder Google Drive</p>
              </div>
            </div>

            {driveSettings?.spreadsheetId ? (
              <div className="py-4 my-4 border-y border-[#D5EDE0] space-y-2 text-sm">
                <p className="font-semibold text-[#0A3C22]">{driveSettings.spreadsheetTitle}</p>
                <p className="text-xs text-[#234734]">
                  Sinkronisasi terakhir: <span className="font-medium">{formattedLastSync}</span>
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={driveSettings.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B6637] hover:underline"
                  >
                    <span>Buka Google Sheets</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {driveSettings.folderUrl && (
                    <a
                      href={driveSettings.folderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B6637] hover:underline"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Buka Folder Drive</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#234734] leading-relaxed my-4">
                Belum ada spreadsheet rekap yang terhubung. Buat folder dan spreadsheet resmi Dayah
                secara otomatis di Google Drive Anda dengan satu klik.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {driveSettings?.spreadsheetId ? (
              <button
                type="button"
                disabled={!accessToken || working}
                onClick={() => setConfirmAction({ type: 'sync' })}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${working ? 'animate-spin' : ''}`} />
                <span>Sinkronkan {registrations.length} Data</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!accessToken || working}
                onClick={() => void handleSetupFolderAndSheet()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>{working ? 'Menyiapkan...' : 'Buat Spreadsheet & Folder'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Excel (.xlsx) Export & Drive Upload */}
        <div className="bg-white border border-[#A9D3B8] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-[#FBF4DF] text-[#B58A1E] flex items-center justify-center shrink-0">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#0A3C22]">
                  File Excel (.xlsx) &amp; Cadangan Drive
                </h3>
                <p className="text-xs text-[#3D6650]">Berisi sheet Data Pendaftar &amp; Ringkasan</p>
              </div>
            </div>

            <p className="text-sm text-[#234734] leading-relaxed my-4">
              Ekspor seluruh data pendaftar santri menjadi file Microsoft Excel (`.xlsx`) lengkap
              dengan rekap jumlah putra/putri dan status seleksi. Anda juga dapat mengarsipkannya
              langsung ke Google Drive.
            </p>

            {driveSettings?.lastExcelBackupName && (
              <div className="pb-4 mb-4 border-b border-[#D5EDE0] text-xs text-[#234734]">
                <span>Cadangan terakhir: </span>
                <a
                  href={driveSettings.lastExcelBackupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0B6637] hover:underline"
                >
                  {driveSettings.lastExcelBackupName}
                </a>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={registrations.length === 0}
              onClick={onDownloadExcel}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0A3C22] bg-[#D5EDE0] hover:bg-[#BCE0C8] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              disabled={!accessToken || working || registrations.length === 0}
              onClick={() => setConfirmAction({ type: 'upload_excel' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B6637] hover:bg-[#084F2A] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Simpan ke Google Drive</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Drive Folder Files */}
      <div className="bg-white border border-[#A9D3B8] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#A9D3B8] flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[#0A3C22]">
              Berkas di Folder Google Drive Dayah
            </h3>
            <p className="text-xs text-[#3D6650]">
              Daftar langsung dari folder Rekap Pendaftaran Santri - Dayah Darul Falah
            </p>
          </div>
          {accessToken && driveSettings?.folderId && (
            <button
              type="button"
              onClick={() => void loadFiles()}
              disabled={loadingFiles}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0A3C22] border border-[#95C7A7] hover:border-[#0B6637] rounded-lg cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingFiles ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-[#D5EDE0]">
          {!accessToken ? (
            <div className="py-10 px-6 text-center text-sm text-[#3D6650]">
              Hubungkan Google Drive di atas untuk melihat daftar berkas yang tersimpan.
            </div>
          ) : !driveSettings?.folderId ? (
            <div className="py-10 px-6 text-center text-sm text-[#3D6650]">
              Folder Google Drive belum dibuat. Klik &ldquo;Buat Spreadsheet &amp; Folder&rdquo; atau &ldquo;Simpan ke Google Drive&rdquo;.
            </div>
          ) : loadingFiles ? (
            <div className="py-8 px-6 text-center text-sm text-[#3D6650]">Memuat berkas dari Google Drive...</div>
          ) : driveFiles.length === 0 ? (
            <div className="py-10 px-6 text-center text-sm text-[#3D6650]">
              Belum ada berkas tersimpan di dalam folder ini.
            </div>
          ) : (
            driveFiles.map((file) => {
              const isSheet = file.mimeType.includes('spreadsheet');
              const modDate = file.modifiedTime
                ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(
                    new Date(file.modifiedTime)
                  )
                : '-';
              return (
                <div
                  key={file.id}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#E8F5EC]/75 transition-colors"
                >
                  <div className="min-w-0">
                    <a
                      href={file.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-[#0A3C22] hover:text-[#0B6637] truncate block"
                    >
                      {file.name}
                    </a>
                    <p className="text-xs text-[#3D6650] mt-0.5">
                      {isSheet ? 'Google Sheets' : 'File Excel (.xlsx)'} · Diperbarui {modDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={file.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 text-xs font-semibold text-[#0B6637] hover:bg-[#D6F0DF] rounded-md transition-colors"
                    >
                      Buka
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ type: 'delete_file', file })}
                      aria-label={`Hapus ${file.name}`}
                      className="p-1.5 text-[#3D6650] hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Mandatory Confirmation Modal for Google Drive / Sheets Mutations */}
      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'sync'
            ? 'Sinkronkan Data ke Google Sheets?'
            : confirmAction?.type === 'upload_excel'
            ? 'Simpan Berkas Excel ke Google Drive?'
            : 'Hapus Berkas dari Google Drive?'
        }
        description={
          confirmAction?.type === 'sync'
            ? `Isi spreadsheet "${driveSettings?.spreadsheetTitle}" di Google Drive akan diperbarui dengan ${registrations.length} data pendaftar terbaru dari website.`
            : confirmAction?.type === 'upload_excel'
            ? `File Excel (.xlsx) baru berisi ${registrations.length} data pendaftar akan diunggah ke folder Google Drive "${driveSettings?.folderId ? 'Rekap Pendaftaran Santri - Dayah Darul Falah' : 'folder baru Dayah'}".`
            : confirmAction?.type === 'delete_file'
            ? `Berkas "${confirmAction.file.name}" akan dihapus permanen dari Google Drive Anda.`
            : ''
        }
        confirmLabel={
          confirmAction?.type === 'delete_file'
            ? 'Hapus Berkas'
            : confirmAction?.type === 'upload_excel'
            ? 'Unggah Excel'
            : 'Perbarui Spreadsheet'
        }
        danger={confirmAction?.type === 'delete_file'}
        loading={working}
        onConfirm={() => void executeConfirmedAction()}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
