import { loadGoogleScript } from './googleDrive';

export async function exportToGoogleSheets(
  title: string,
  rows: (string | number)[][]
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  await loadGoogleScript();

  return new Promise((resolve, reject) => {
    try {
      if (!window.google?.accounts?.oauth2) {
        reject(new Error('Google Identity Services script failed to load.'));
        return;
      }

      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: '1092837492837-applet.apps.googleusercontent.com',
        scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
        callback: async (response: any) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error));
            return;
          }

          const accessToken = response.access_token;
          if (!accessToken) {
            reject(new Error('No access token received for Google Sheets.'));
            return;
          }

          try {
            // 1. Create Spreadsheet
            const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                properties: {
                  title: title,
                },
              }),
            });

            if (!createRes.ok) {
              const err = await createRes.json().catch(() => ({}));
              reject(new Error(err.error?.message || `Failed to create Google Sheet (${createRes.status})`));
              return;
            }

            const sheetData = await createRes.json();
            const spreadsheetId = sheetData.spreadsheetId;
            const spreadsheetUrl = sheetData.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

            // 2. Populate values
            const updateRes = await fetch(
              `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1?valueInputOption=USER_ENTERED`,
              {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                  range: 'A1',
                  majorDimension: 'ROWS',
                  values: rows,
                }),
              }
            );

            if (!updateRes.ok) {
              const err = await updateRes.json().catch(() => ({}));
              reject(new Error(err.error?.message || `Failed to write rows to Google Sheet (${updateRes.status})`));
              return;
            }

            resolve({
              spreadsheetId,
              spreadsheetUrl,
            });
          } catch (fetchErr) {
            reject(fetchErr);
          }
        },
      });

      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err) {
      reject(err);
    }
  });
}
