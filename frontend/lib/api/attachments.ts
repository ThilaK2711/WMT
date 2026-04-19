import * as SecureStore from 'expo-secure-store';
import { TOKEN_KEY } from './client';
import type { AttachmentDto } from './types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://175.41.164.28:8080';

// Use fetch directly — Axios + React Native XHR strips the multipart boundary
// when Content-Type is set manually, causing the server to reject the body.
export async function uploadAttachments(
  complaintId: string,
  files: Array<{ uri: string; name: string; mimeType: string }>,
): Promise<AttachmentDto[]> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);

  const formData = new FormData();
  for (const file of files) {
    formData.append('files', { uri: file.uri, name: file.name, type: file.mimeType } as unknown as Blob);
  }

  const response = await fetch(
    `${BASE_URL}/api/complaints/${complaintId}/attachments`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  if (!response.ok) {
    const text = await response.text().catch(() => response.status.toString());
    throw new Error(`Upload failed ${response.status}: ${text}`);
  }

  return response.json() as Promise<AttachmentDto[]>;
}
