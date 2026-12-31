import type {
  ImageToVideoState,
  VideoAspectRatio,
  VideoBuilderState,
  VideoDurationOption,
} from '../types/video';

const VIDEO_STORAGE_KEY = 'omni_video_helper_presets_v1';
const I2V_STORAGE_KEY = 'omni_video_helper_i2v_presets_v1';

const VALID_ASPECT_RATIOS = new Set<string>(['16:9', '9:16', '1:1']);
const VALID_DURATIONS = new Set<string>(['5s', '8s', '10s', '15s']);

export interface SavedVideoPreset {
  id: string;
  name: string;
  createdAt: string;
  state: VideoBuilderState;
}

export interface SavedI2VPreset {
  id: string;
  name: string;
  createdAt: string;
  state: ImageToVideoState;
}

function isValidAspectRatio(value: unknown): value is VideoAspectRatio {
  return typeof value === 'string' && VALID_ASPECT_RATIOS.has(value);
}

function isValidDuration(value: unknown): value is VideoDurationOption {
  return typeof value === 'string' && VALID_DURATIONS.has(value);
}

function isValidVideoBuilderState(value: unknown): value is VideoBuilderState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.subject === 'string' &&
    typeof v.location === 'string' &&
    typeof v.actionFlow === 'string' &&
    isValidAspectRatio(v.aspectRatio) &&
    isValidDuration(v.duration)
  );
}

function isValidI2VState(value: unknown): value is ImageToVideoState {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.subMode === 'string' &&
    typeof v.motionInstruction === 'string' &&
    isValidAspectRatio(v.aspectRatio) &&
    isValidDuration(v.duration)
  );
}

function sanitizeVideoPresets(raw: unknown): SavedVideoPreset[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is SavedVideoPreset => {
    if (typeof item !== 'object' || item === null) return false;
    const obj = item as Record<string, unknown>;
    return (
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.createdAt === 'string' &&
      isValidVideoBuilderState(obj.state)
    );
  });
}

function sanitizeI2VPresets(raw: unknown): SavedI2VPreset[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is SavedI2VPreset => {
    if (typeof item !== 'object' || item === null) return false;
    const obj = item as Record<string, unknown>;
    return (
      typeof obj.id === 'string' &&
      typeof obj.name === 'string' &&
      typeof obj.createdAt === 'string' &&
      isValidI2VState(obj.state)
    );
  });
}

export function loadVideoPresets(): SavedVideoPreset[] {
  try {
    const raw = window.localStorage.getItem(VIDEO_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeVideoPresets(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveVideoPresets(presets: readonly SavedVideoPreset[]): boolean {
  try {
    window.localStorage.setItem(VIDEO_STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
}

export function loadI2VPresets(): SavedI2VPreset[] {
  try {
    const raw = window.localStorage.getItem(I2V_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeI2VPresets(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveI2VPresets(presets: readonly SavedI2VPreset[]): boolean {
  try {
    window.localStorage.setItem(I2V_STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
}

export function createVideoPresetId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `vpreset_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function downloadJson(data: unknown, filenamePrefix: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportVideoPresetsToJson(
  presets: readonly SavedVideoPreset[]
): void {
  downloadJson(presets, 'omni-video-presets');
}

export function exportI2VPresetsToJson(
  presets: readonly SavedI2VPreset[]
): void {
  downloadJson(presets, 'omni-i2v-presets');
}

export function parseImportedVideoPresets(jsonText: string): SavedVideoPreset[] {
  const parsed: unknown = JSON.parse(jsonText);
  const valid = sanitizeVideoPresets(parsed);
  if (valid.length === 0) {
    throw new Error('有効な新規動画プリセットが見つかりませんでした。');
  }
  return valid;
}

export function parseImportedI2VPresets(jsonText: string): SavedI2VPreset[] {
  const parsed: unknown = JSON.parse(jsonText);
  const valid = sanitizeI2VPresets(parsed);
  if (valid.length === 0) {
    throw new Error('有効な画像から動画プリセットが見つかりませんでした。');
  }
  return valid;
}