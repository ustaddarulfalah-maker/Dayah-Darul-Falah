import type { DriveFileItem, RegistrationRecord } from '../types/pesantren';
import { buildExcelBlob, EXCEL_HEADERS, registrationToRow } from './excelExport';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';

export const DEFAULT_FOLDER_NAME = 'Rekap Pendaftaran Santri - Dayah Darul Falah';
export const DEFAULT_SHEET_TITLE = 'Rekap Santri Baru - Dayah Darul Falah Al-Aziziyyah';

export class GoogleApiAuthError extends Error {
  constructor(message = 'Sesi izin Google Drive/Sheets berakhir. Silakan masuk ulang dengan Google.') {
    super(message);
    this.name = 'GoogleApiAuthError';
  }
}

async function googleFetch(url: string, accessToken: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers || {}),
    },
  });
  if (res.status === 401) {
    throw new GoogleApiAuthError();
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let msg = `Permintaan Google API gagal (${res.status}).`;
    try {
      const json = JSON.parse(errText) as { error?: { message?: string } };
      if (json.error?.message) msg = json.error.message;
    } catch {
      if (errText) msg = errText.slice(0, 180);
    }
    throw new Error(msg);
  }
  return res;
}

export async function ensureDriveFolder(
  accessToken: string,
  existingFolderId?: string
): Promise<{ folderId: string; folderUrl: string }> {
  if (existingFolderId) {
    try {
      const res = await googleFetch(
        `${DRIVE_API}/files/${encodeURIComponent(existingFolderId)}?fields=id,webViewLink,trashed`,
        accessToken
      );
      const data = (await res.json()) as { id: string; webViewLink?: string; trashed?: boolean };
      if (data.id && !data.trashed) {
        return {
          folderId: data.id,
          folderUrl: data.webViewLink || `https://drive.google.com/drive/folders/${data.id}`,
        };
      }
    } catch (err) {
      if (err instanceof GoogleApiAuthError) throw err;
    }
  }

  // Create new folder
  const res = await googleFetch(`${DRIVE_API}/files?fields=id,webViewLink`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: DEFAULT_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  const created = (await res.json()) as { id: string; webViewLink?: string };
  return {
    folderId: created.id,
    folderUrl: created.webViewLink || `https://drive.google.com/drive/folders/${created.id}`,
  };
}

export async function createRecapSpreadsheet(
  accessToken: string,
  folderId: string
): Promise<{ spreadsheetId: string; spreadsheetUrl: string; spreadsheetTitle: string; sheetId: number; sheetTitle: string }> {
  const sheetTitle = 'Data Pendaftar';
  const createRes = await googleFetch(SHEETS_API, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      properties: {
        title: DEFAULT_SHEET_TITLE,
        locale: 'id_ID',
      },
      sheets: [
        {
          properties: {
            title: sheetTitle,
            gridProperties: {
              frozenRowCount: 1,
              rowCount: 1000,
              columnCount: EXCEL_HEADERS.length,
            },
          },
        },
      ],
    }),
  });

  const spreadsheet = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties: { title: string };
    sheets: { properties: { sheetId: number; title: string } }[];
  };

  const spreadsheetId = spreadsheet.spreadsheetId;
  const firstSheetId = spreadsheet.sheets?.[0]?.properties?.sheetId ?? 0;

  // Move spreadsheet into the Drive folder
  const metaRes = await googleFetch(
    `${DRIVE_API}/files/${encodeURIComponent(spreadsheetId)}?fields=parents`,
    accessToken
  );
  const meta = (await metaRes.json()) as { parents?: string[] };
  const removeParents = meta.parents?.join(',') || '';
  const moveUrl = removeParents
    ? `${DRIVE_API}/files/${encodeURIComponent(spreadsheetId)}?addParents=${encodeURIComponent(folderId)}&removeParents=${encodeURIComponent(removeParents)}&fields=id,webViewLink`
    : `${DRIVE_API}/files/${encodeURIComponent(spreadsheetId)}?addParents=${encodeURIComponent(folderId)}&fields=id,webViewLink`;

  await googleFetch(moveUrl, accessToken, { method: 'PATCH' });

  // Format header row with Islamic emerald green & white bold typography
  await googleFetch(`${SHEETS_API}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requests: [
        {
          repeatCell: {
            range: {
              sheetId: firstSheetId,
              startRowIndex: 0,
              endRowIndex: 1,
              startColumnIndex: 0,
              endColumnIndex: EXCEL_HEADERS.length,
            },
            cell: {
              userEnteredFormat: {
                backgroundColor: { red: 0.059, green: 0.318, blue: 0.196 },
                textFormat: {
                  foregroundColor: { red: 1, green: 1, blue: 1 },
                  bold: true,
                  fontSize: 10,
                },
                horizontalAlignment: 'LEFT',
                verticalAlignment: 'MIDDLE',
              },
            },
            fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment)',
          },
        },
        {
          updateDimensionProperties: {
            range: {
              sheetId: firstSheetId,
              dimension: 'ROWS',
              startIndex: 0,
              endIndex: 1,
            },
            properties: { pixelSize: 38 },
            fields: 'pixelSize',
          },
        },
      ],
    }),
  });

  // Write initial headers
  const range = `'${sheetTitle}'!A1:Q1`;
  await googleFetch(
    `${SHEETS_API}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [EXCEL_HEADERS] }),
    }
  );

  return {
    spreadsheetId,
    spreadsheetUrl:
      spreadsheet.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    spreadsheetTitle: spreadsheet.properties?.title || DEFAULT_SHEET_TITLE,
    sheetId: firstSheetId,
    sheetTitle,
  };
}

async function getFirstSheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<{ sheetId: number; sheetTitle: string }> {
  const res = await googleFetch(
    `${SHEETS_API}/${encodeURIComponent(spreadsheetId)}?fields=sheets.properties`,
    accessToken
  );
  const data = (await res.json()) as {
    sheets?: { properties: { sheetId: number; title: string } }[];
  };
  const first = data.sheets?.[0]?.properties;
  if (!first) {
    throw new Error('Spreadsheet tidak memiliki lembar (tab) yang dapat dibaca.');
  }
  return { sheetId: first.sheetId, sheetTitle: first.title };
}

export async function syncRegistrationsToGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  records: RegistrationRecord[]
): Promise<{ rowCount: number; syncedAt: string }> {
  const { sheetTitle, sheetId } = await getFirstSheetMetadata(accessToken, spreadsheetId);
  const clearRange = `'${sheetTitle}'!A1:Z2000`;

  // Clear previous rows to keep exact mirror without duplicates
  await googleFetch(
    `${SHEETS_API}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(clearRange)}:clear`,
    accessToken,
    { method: 'POST' }
  );

  const values = [EXCEL_HEADERS, ...records.map(registrationToRow)];
  const endRow = Math.max(values.length, 1);
  const writeRange = `'${sheetTitle}'!A1:Q${endRow}`;

  await googleFetch(
    `${SHEETS_API}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(writeRange)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values }),
    }
  );

  // Re-apply neat header styling & auto resize columns
  await googleFetch(`${SHEETS_API}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requests: [
        {
          repeatCell: {
            range: {
              sheetId,
              startRowIndex: 0,
              endRowIndex: 1,
              startColumnIndex: 0,
              endColumnIndex: EXCEL_HEADERS.length,
            },
            cell: {
              userEnteredFormat: {
                backgroundColor: { red: 0.059, green: 0.318, blue: 0.196 },
                textFormat: {
                  foregroundColor: { red: 1, green: 1, blue: 1 },
                  bold: true,
                  fontSize: 10,
                },
                verticalAlignment: 'MIDDLE',
              },
            },
            fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment)',
          },
        },
        {
          autoResizeDimensions: {
            dimensions: {
              sheetId,
              dimension: 'COLUMNS',
              startIndex: 0,
              endIndex: EXCEL_HEADERS.length,
            },
          },
        },
      ],
    }),
  }).catch(() => {
    // Non-fatal formatting failure
  });

  return {
    rowCount: records.length,
    syncedAt: new Date().toISOString(),
  };
}

export async function uploadExcelBackupToDrive(
  accessToken: string,
  folderId: string,
  records: RegistrationRecord[]
): Promise<{ fileId: string; fileName: string; webViewLink: string }> {
  const { blob, filename } = buildExcelBlob(records);
  const metadata = {
    name: filename,
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    parents: [folderId],
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', blob, filename);

  const res = await googleFetch(
    `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,name,webViewLink`,
    accessToken,
    {
      method: 'POST',
      body: form,
    }
  );
  const uploaded = (await res.json()) as { id: string; name: string; webViewLink?: string };
  return {
    fileId: uploaded.id,
    fileName: uploaded.name || filename,
    webViewLink: uploaded.webViewLink || `https://drive.google.com/file/d/${uploaded.id}/view`,
  };
}

export async function listDriveFolderFiles(
  accessToken: string,
  folderId: string
): Promise<DriveFileItem[]> {
  const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent('files(id,name,mimeType,webViewLink,modifiedTime,size)');
  const res = await googleFetch(
    `${DRIVE_API}/files?q=${query}&orderBy=modifiedTime%20desc&pageSize=30&fields=${fields}`,
    accessToken
  );
  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files || [];
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  await googleFetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}`, accessToken, {
    method: 'DELETE',
  });
}
