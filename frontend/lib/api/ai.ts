import { apiClient } from './client';
import type { AiDetectionResult, GeminiAnalysis } from './types';

export async function detectAiImage(
  imageUri: string,
  imageName: string,
  imageMimeType: string,
): Promise<AiDetectionResult> {
  const formData = new FormData();
  formData.append('file', { uri: imageUri, name: imageName, type: imageMimeType } as unknown as Blob);
  const { data } = await apiClient.post<AiDetectionResult>('/api/ai/detect', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function analyseWithGemini(description: string): Promise<GeminiAnalysis> {
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set');

  const prompt = `You are a citizen complaint routing assistant for a Sri Lankan government portal.
Analyse this complaint and return JSON with:
- priority: "HIGH", "MEDIUM", or "LOW"
- summary: 1-2 sentence plain-language summary
- routing_hint: which authority type this likely belongs to

Complaint: "${description.replace(/"/g, '\\"')}"
Return only valid JSON. No markdown.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
  );
  const result = await res.json();
  if (!res.ok) throw new Error(`Gemini API error ${res.status}`);
  const text: string = result.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  // Strip markdown code fences if Gemini wraps the JSON
  const clean = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  return JSON.parse(clean) as GeminiAnalysis;
}
