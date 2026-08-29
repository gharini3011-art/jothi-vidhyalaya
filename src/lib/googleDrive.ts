declare global {
  interface Window {
    google?: any;
  }
}

let isScriptLoading = false;

export function loadGoogleScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }
    if (isScriptLoading) {
      const checkInterval = setInterval(() => {
        if (window.google?.accounts?.oauth2) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      return;
    }

    isScriptLoading = true;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      isScriptLoading = false;
      resolve();
    };
    script.onerror = (err) => {
      isScriptLoading = false;
      reject(err);
    };
    document.body.appendChild(script);
  });
}

export async function uploadToDrive(
  filename: string,
  content: string,
  mimeType = 'text/csv'
): Promise<{ fileId: string; webViewLink?: string }> {
  await loadGoogleScript();

  return new Promise((resolve, reject) => {
    try {
      if (!window.google?.accounts?.oauth2) {
        reject(new Error('Google Identity Services script failed to load.'));
        return;
      }

      // Initialize OAuth Token Client
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: '1092837492837-applet.apps.googleusercontent.com', // Placeholder or standard AI Studio client
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: async (response: any) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error));
            return;
          }

          const accessToken = response.access_token;
          if (!accessToken) {
            reject(new Error('No access token received from Google Identity Services.'));
            return;
          }

          try {
            const metadata = {
              name: filename,
              mimeType: mimeType,
            };

            const boundary = 'foo_bar_baz_jvmhss';
            const delimiter = `\r\n--${boundary}\r\n`;
            const close_delim = `\r\n--${boundary}--`;

            const multipartRequestBody =
              delimiter +
              'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
              JSON.stringify(metadata) +
              delimiter +
              `Content-Type: ${mimeType}\r\n\r\n` +
              content +
              close_delim;

            const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
              method: 'POST',
              headers: {
                'Content-Type': `multipart/related; boundary=${boundary}`,
                Authorization: `Bearer ${accessToken}`,
              },
              body: multipartRequestBody,
            });

            if (!res.ok) {
              const errData = await res.json().catch(() => ({}));
              reject(new Error(errData.error?.message || `Google Drive HTTP ${res.status} upload failed.`));
              return;
            }

            const data = await res.json();
            resolve({ fileId: data.id, webViewLink: data.webViewLink });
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
