const HISTORY_STORAGE_KEY = 'omni_video_helper_copy_history_v1';
const MAX_HISTORY_ITEMS = 15;

export interface VideoCopyHistoryItem {
  id: string;
  modeLabel: string;
  prompt: string;
  copiedAt: string;
}

export function loadVideoCopyHistory(): VideoCopyHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is VideoCopyHistoryItem => {
      if (typeof item !== 'object' || item === null) return false;
      const obj = item as Record<string, unknown>;
      return (
        typeof obj.id === 'string' &&
        typeof obj.modeLabel === 'string' &&
        typeof obj.prompt === 'string' &&
        typeof obj.copiedAt === 'string'
      );
    });
  } catch {
    return [];
  }
}

export function saveVideoCopyHistory(
  items: readonly VideoCopyHistoryItem[]
): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ストレージ上限時は無視
  }
}

export function pushVideoCopyHistory(
  prev: readonly VideoCopyHistoryItem[],
  modeLabel: string,
  prompt: string
): VideoCopyHistoryItem[] {
  const trimmed = prompt.trim();
  if (!trimmed) return [...prev];

  // 直前と同一プロンプトなら重複追加しない
  if (prev[0]?.prompt === trimmed) {
    return [...prev];
  }

  const now = new Date();
  const copiedAt = now.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const nextItem: VideoCopyHistoryItem = {
    id: `vhist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    modeLabel,
    prompt: trimmed,
    copiedAt,
  };

  return [nextItem, ...prev].slice(0, MAX_HISTORY_ITEMS);
}