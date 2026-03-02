const YT_API_KEY = "yt_api_key";
const GEMINI_API_KEY = "gemini_api_key";
const SELECTED_IDS_KEY = "selected_channel_ids";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

// ── YouTube API key ──
export function loadYouTubeApiKey(): string {
  if (!isBrowser()) return "";
  return localStorage.getItem(YT_API_KEY) ?? "";
}

export function saveYouTubeApiKey(key: string) {
  if (!isBrowser()) return;
  localStorage.setItem(YT_API_KEY, key);
}

export function clearYouTubeApiKey() {
  if (!isBrowser()) return;
  localStorage.removeItem(YT_API_KEY);
}

// ── Gemini API key ──
export function loadGeminiApiKey(): string {
  if (!isBrowser()) return "";
  return localStorage.getItem(GEMINI_API_KEY) ?? "";
}

export function saveGeminiApiKey(key: string) {
  if (!isBrowser()) return;
  localStorage.setItem(GEMINI_API_KEY, key);
}

export function clearGeminiApiKey() {
  if (!isBrowser()) return;
  localStorage.removeItem(GEMINI_API_KEY);
}

// ── Selected channel IDs ──
export function loadSelectedIds(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(SELECTED_IDS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function saveSelectedIds(ids: Set<string>) {
  if (!isBrowser()) return;
  localStorage.setItem(SELECTED_IDS_KEY, JSON.stringify([...ids]));
}
