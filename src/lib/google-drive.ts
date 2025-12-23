import { getSession } from './supabase';

export interface DriveFile {
    id: string;
    name: string;
    mimeType: string;
    modifiedTime: string;
    webViewLink?: string;
}

export interface DriveFolder {
    id: string;
    name: string;
}

/**
 * Get Google Drive access token from Supabase session
 */
async function getAccessToken(): Promise<string | null> {
    const { session } = await getSession();
    return session?.provider_token || null;
}

/**
 * List folders in Google Drive
 */
export async function listFolders(): Promise<DriveFolder[]> {
    const token = await getAccessToken();
    if (!token) {
        console.error('No access token available');
        return [];
    }

    try {
        const response = await fetch(
            `https://www.googleapis.com/drive/v3/files?q=mimeType='application/vnd.google-apps.folder' and trashed=false&fields=files(id,name)`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            console.error('Drive API error:', await response.text());
            return [];
        }

        const data = await response.json();
        return data.files || [];
    } catch (error) {
        console.error('Error listing folders:', error);
        return [];
    }
}

/**
 * List PDF files in a specific folder
 */
export async function listPDFsInFolder(folderId: string): Promise<DriveFile[]> {
    const token = await getAccessToken();
    if (!token) {
        console.error('No access token available');
        return [];
    }

    try {
        const response = await fetch(
            `https://www.googleapis.com/drive/v3/files?q='${folderId}' in parents and mimeType='application/pdf' and trashed=false&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            console.error('Drive API error:', await response.text());
            return [];
        }

        const data = await response.json();
        return data.files || [];
    } catch (error) {
        console.error('Error listing PDFs:', error);
        return [];
    }
}

/**
 * Download PDF file content as ArrayBuffer
 */
export async function downloadPDF(fileId: string): Promise<ArrayBuffer | null> {
    const token = await getAccessToken();
    if (!token) {
        console.error('No access token available');
        return null;
    }

    try {
        const response = await fetch(
            `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            console.error('Drive API error:', await response.text());
            return null;
        }

        return await response.arrayBuffer();
    } catch (error) {
        console.error('Error downloading PDF:', error);
        return null;
    }
}

/**
 * Get file info
 */
export async function getFileInfo(fileId: string): Promise<DriveFile | null> {
    const token = await getAccessToken();
    if (!token) {
        console.error('No access token available');
        return null;
    }

    try {
        const response = await fetch(
            `https://www.googleapis.com/drive/v3/files/${fileId}?fields=id,name,mimeType,modifiedTime,webViewLink`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            console.error('Drive API error:', await response.text());
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('Error getting file info:', error);
        return null;
    }
}

/**
 * Watch a folder for new files (get files modified after a certain date)
 */
export async function getNewFilesInFolder(
    folderId: string,
    afterDate: Date
): Promise<DriveFile[]> {
    const token = await getAccessToken();
    if (!token) {
        console.error('No access token available');
        return [];
    }

    const dateString = afterDate.toISOString();

    try {
        const response = await fetch(
            `https://www.googleapis.com/drive/v3/files?q='${folderId}' in parents and mimeType='application/pdf' and modifiedTime > '${dateString}' and trashed=false&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime desc`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (!response.ok) {
            console.error('Drive API error:', await response.text());
            return [];
        }

        const data = await response.json();
        return data.files || [];
    } catch (error) {
        console.error('Error checking new files:', error);
        return [];
    }
}
