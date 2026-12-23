import { Lang } from '../data/farmData';
import { PipelineStepId, PipelineStepStatus } from './types';

/**
 * Simple localStorage JSON helpers with safe fallback
 */
export function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota full or unavailable — ignore silently
  }
}

/**
 * Resize image in browser so uploads stay fast even on slow rural mobile networks
 */
export function compressImageFile(file: File, maxDim = 1024, quality = 0.78): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Format YYYY-MM-DD + offset days
 */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysFromToday(isoDate: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(isoDate + 'T00:00:00').getTime();
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Read-aloud speech synthesis helper (🔊)
 */
export function speakText(text: string, lang: Lang, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return false;

  const utter = new SpeechSynthesisUtterance(cleanText);
  const voices = window.speechSynthesis.getVoices();

  if (lang === 'ne') {
    const neVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ne'));
    const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (neVoice) {
      utter.voice = neVoice;
      utter.lang = neVoice.lang;
    } else if (hiVoice) {
      utter.voice = hiVoice;
      utter.lang = hiVoice.lang;
    } else {
      utter.lang = 'ne-NP';
    }
    utter.rate = 0.92;
  } else {
    const enVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (enVoice) utter.voice = enVoice;
    utter.lang = 'en-US';
    utter.rate = 0.95;
  }

  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Format Nepali Rupees cleanly
 */
export function formatNpr(amount: number): string {
  return `रु ${Math.round(amount).toLocaleString('en-US')}`;
}

/**
 * Weather WMO code label
 */
export function describeWeatherCode(code: number, lang: Lang): string {
  if (code === 0) return lang === 'ne' ? 'सफा घाम' : 'Clear Sky';
  if (code <= 3) return lang === 'ne' ? 'आंशिक बदली' : 'Partly Cloudy';
  if (code === 45 || code === 48) return lang === 'ne' ? 'हुस्सु / कुहिरो' : 'Fog / Mist';
  if (code >= 51 && code <= 67) return lang === 'ne' ? 'सिमसिमे / पानी' : 'Drizzle / Rain';
  if (code >= 71 && code <= 77) return lang === 'ne' ? 'हिमपात' : 'Snow';
  if (code >= 80 && code <= 82) return lang === 'ne' ? 'झरी / भारी वर्षा' : 'Rain Showers';
  if (code >= 95) return lang === 'ne' ? 'मेघगर्जन सहित वर्षा' : 'Thunderstorm';
  return lang === 'ne' ? 'बदली' : 'Cloudy';
}

export class PipelineStepError extends Error {
  step: PipelineStepId;
  constructor(step: PipelineStepId, message: string) {
    super(message);
    this.name = 'PipelineStepError';
    this.step = step;
  }
}

/**
 * Reads an SSE stream emitted by /api/diagnose or /api/chat and calls onProgress
 * for each of the 3 verification steps (diagnose → check → simplify).
 * Guarantees throwing if any step fails or stream ends without a verified result.
 */
export async function streamPipelineRequest<T>(
  url: string,
  body: Record<string, unknown>,
  onProgress: (step: PipelineStepId, status: PipelineStepStatus) => void
): Promise<T> {
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    let errText = `Server error (${resp.status})`;
    try {
      const json = (await resp.json()) as { error?: string };
      if (json.error) errText = json.error;
    } catch {
      // ignore parse failure
    }
    throw new PipelineStepError('diagnose', errText);
  }

  if (!resp.body) {
    throw new PipelineStepError('diagnose', 'Streaming response unavailable.');
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalPayload: T | undefined;
  let receivedResult = false;

  const processEventBlock = (block: string) => {
    const lines = block.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      const event = JSON.parse(jsonStr) as {
        type: 'progress' | 'error' | 'result';
        step?: PipelineStepId;
        status?: PipelineStepStatus;
        message?: string;
        payload?: T;
      };
      if (event.type === 'progress' && event.step && event.status) {
        onProgress(event.step, event.status);
      } else if (event.type === 'error') {
        const failedStep: PipelineStepId = event.step || 'diagnose';
        onProgress(failedStep, 'failed');
        throw new PipelineStepError(failedStep, event.message || 'Verification step failed.');
      } else if (event.type === 'result' && event.payload !== undefined) {
        finalPayload = event.payload;
        receivedResult = true;
      }
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIndex = buffer.indexOf('\n\n');
    while (sepIndex !== -1) {
      const block = buffer.slice(0, sepIndex);
      buffer = buffer.slice(sepIndex + 2);
      processEventBlock(block);
      sepIndex = buffer.indexOf('\n\n');
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) {
    processEventBlock(buffer);
  }

  if (!receivedResult || finalPayload === undefined) {
    throw new PipelineStepError('diagnose', 'Stream closed before verification completed.');
  }

  return finalPayload;
}
