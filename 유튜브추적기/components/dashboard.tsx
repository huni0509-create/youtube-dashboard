"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  Zap,
  BarChart3,
  KeyRound,
  EyeOff,
  Eye,
  Loader2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { ChannelGrid } from "@/components/channel-grid";
import { FilterPanel } from "@/components/filter-panel";
import { VideoResults } from "@/components/video-results";
import { AnalysisPanel } from "@/components/analysis-panel";
import { CHANNELS as DEFAULT_CHANNELS } from "@/lib/channels-data";
import { startDataCollection } from "@/lib/youtube-api";
import type { CollectionResult, ChannelInfo } from "@/lib/youtube-api";
import {
  loadYouTubeApiKey,
  saveYouTubeApiKey,
  clearYouTubeApiKey,
  loadGeminiApiKey,
  saveGeminiApiKey,
  clearGeminiApiKey,
  loadSelectedIds,
  saveSelectedIds,
} from "@/lib/local-storage";

export function Dashboard() {
  // ── API Keys (initialized from localStorage) ──
  const [ytApiKey, setYtApiKey] = useState("");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [showYtKey, setShowYtKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [ytKeySaved, setYtKeySaved] = useState(false);
  const [geminiKeySaved, setGeminiKeySaved] = useState(false);

  // ── Channel selection ──
  const [channels, setChannels] = useState<ChannelInfo[]>(DEFAULT_CHANNELS);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // ── Hydrate from localStorage on mount ──
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const storedYt = loadYouTubeApiKey();
    const storedGemini = loadGeminiApiKey();
    const storedIds = loadSelectedIds();

    if (storedYt) {
      setYtApiKey(storedYt);
      setYtKeySaved(true);
    }
    if (storedGemini) {
      setGeminiApiKey(storedGemini);
      setGeminiKeySaved(true);
    }
    if (storedIds.length > 0) {
      const validIds = new Set(
        storedIds.filter((id) => DEFAULT_CHANNELS.some((c) => c.id === id))
      );
      setSelectedIds(validIds);
    }
    setHydrated(true);
  }, []);

  // ── Persist selections to localStorage ──
  useEffect(() => {
    if (!hydrated) return;
    saveSelectedIds(selectedIds);
  }, [selectedIds, hydrated]);

  // ── YouTube API key save/clear ──
  const handleSaveYtKey = useCallback(() => {
    if (ytApiKey.trim()) {
      saveYouTubeApiKey(ytApiKey);
      setYtKeySaved(true);
    }
  }, [ytApiKey]);

  const handleClearYtKey = useCallback(() => {
    clearYouTubeApiKey();
    setYtApiKey("");
    setYtKeySaved(false);
  }, []);

  // ── Gemini API key save/clear ──
  const handleSaveGeminiKey = useCallback(() => {
    if (geminiApiKey.trim()) {
      saveGeminiApiKey(geminiApiKey);
      setGeminiKeySaved(true);
    }
  }, [geminiApiKey]);

  const handleClearGeminiKey = useCallback(() => {
    clearGeminiApiKey();
    setGeminiApiKey("");
    setGeminiKeySaved(false);
  }, []);

  // ── Channel toggles ──
  const toggleChannel = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(channels.map((c) => c.id)));
  }, [channels]);

  const deselectAll = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const selectCategory = useCallback(
    (category: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const c of channels) {
          if (c.category === category) next.add(c.id);
        }
        return next;
      });
    },
    [channels]
  );

  const deselectCategory = useCallback(
    (category: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const c of channels) {
          if (c.category === category) next.delete(c.id);
        }
        return next;
      });
    },
    [channels]
  );

  // ── Dynamic channel management ──
  const addChannel = useCallback(
    (handleOrName: string) => {
      const trimmed = handleOrName.trim();
      if (!trimmed) return;
      const normalizedHandle = trimmed.startsWith("@")
        ? trimmed
        : `@${trimmed}`;
      const exists = channels.some(
        (c) =>
          c.handle.toLowerCase() === normalizedHandle.toLowerCase() ||
          c.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) {
        alert("이미 추가된 채널입니다.");
        return;
      }
      const tempId = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const newChannel: ChannelInfo = {
        id: tempId,
        handle: normalizedHandle,
        name: trimmed.startsWith("@") ? trimmed.slice(1) : trimmed,
        category: "사용자 추가",
      };
      setChannels((prev) => [...prev, newChannel]);
      setSelectedIds((prev) => new Set([...prev, tempId]));
    },
    [channels]
  );

  const deleteChannel = useCallback((id: string) => {
    setChannels((prev) => prev.filter((c) => c.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  // ── Filters ──
  const [videoTypes, setVideoTypes] = useState<Set<"longform" | "shorts">>(
    new Set(["longform", "shorts"])
  );
  const [minViews, setMinViews] = useState(50000);
  const [trackingEnabled, setTrackingEnabled] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(0);

  const toggleVideoType = useCallback((type: "longform" | "shorts") => {
    setVideoTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }, []);

  // ── Collection state ──
  const [isCollecting, setIsCollecting] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
  const [result, setResult] = useState<CollectionResult | null>(null);

  // ── Next auto-collection countdown ──
  const [nextRefreshIn, setNextRefreshIn] = useState(0);

  const isCollectingRef = useRef(isCollecting);
  isCollectingRef.current = isCollecting;

  // ── Start collection ──
  const handleStart = useCallback(async () => {
    if (!ytApiKey.trim()) {
      alert("YouTube API 키를 입력해주세요.");
      return;
    }
    const selectedChannels = channels.filter((c) => selectedIds.has(c.id));
    if (selectedChannels.length === 0) {
      alert("채널을 1개 이상 선택해주세요.");
      return;
    }
    if (videoTypes.size === 0) {
      alert("영상 타입을 1개 이상 선택해주세요.");
      return;
    }

    const params = {
      channels: selectedChannels,
      videoTypes: Array.from(videoTypes),
      minViews,
    };

    setIsCollecting(true);
    setProgressMsg("데이터 수집을 시작합니다...");

    try {
      const collectionResult = await startDataCollection(
        params,
        ytApiKey.trim(),
        (msg) => setProgressMsg(msg)
      );
      setResult(collectionResult);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
      alert(`데이터 수집 실패: ${message}`);
    } finally {
      setIsCollecting(false);
      setProgressMsg("");
    }
  }, [ytApiKey, selectedIds, channels, videoTypes, minViews]);

  const handleStartRef = useRef(handleStart);
  handleStartRef.current = handleStart;

  // ── Auto-collection interval logic ──
  useEffect(() => {
    if (!trackingEnabled || refreshInterval <= 0) {
      setNextRefreshIn(0);
      return;
    }
    setNextRefreshIn(refreshInterval);
    const countdownId = setInterval(() => {
      setNextRefreshIn((prev) => (prev <= 1 ? refreshInterval : prev - 1));
    }, 1000);
    const collectionId = setInterval(() => {
      if (!isCollectingRef.current) {
        handleStartRef.current();
      }
    }, refreshInterval * 1000);
    return () => {
      clearInterval(countdownId);
      clearInterval(collectionId);
    };
  }, [trackingEnabled, refreshInterval]);

  const handleTrackingToggle = useCallback(() => {
    setTrackingEnabled((prev) => {
      if (prev) {
        setRefreshInterval(0);
        setNextRefreshIn(0);
      }
      return !prev;
    });
  }, []);

  const formatCountdown = (sec: number) => {
    if (sec <= 0) return "";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m > 0) return `${m}분 ${String(s).padStart(2, "0")}초`;
    return `${s}초`;
  };

  const isAutoTracking = trackingEnabled && refreshInterval > 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15">
            <BarChart3 className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground sm:text-lg">
              YouTube 정치 채널 트렌드 추적
            </h1>
            <p className="text-xs text-muted-foreground">
              실시간 데이터 수집 및 AI 분석 대시보드
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {isAutoTracking && nextRefreshIn > 0 && (
              <span className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary sm:flex">
                <RefreshCw
                  className="size-3 animate-spin"
                  style={{ animationDuration: "3s" }}
                />
                {formatCountdown(nextRefreshIn)} 후 수집
              </span>
            )}
            <span
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium ${
                isAutoTracking
                  ? "bg-primary/15 text-primary"
                  : trackingEnabled
                    ? "bg-primary/10 text-primary/70"
                    : "bg-secondary text-muted-foreground"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  isAutoTracking
                    ? "bg-primary animate-pulse"
                    : "bg-muted-foreground"
                }`}
              />
              {isAutoTracking
                ? "자동 추적 중"
                : trackingEnabled
                  ? "주기 미설정"
                  : "대기"}
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-6">
          {/* ── API Key Section ── */}
          <section
            aria-label="API 키 설정"
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="size-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground">API 키 관리</h2>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                브라우저 로컬 저장
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* YouTube API Key */}
              <ApiKeyField
                label="YouTube Data API v3"
                icon={<KeyRound className="size-3.5" />}
                value={ytApiKey}
                onChange={(v) => {
                  setYtApiKey(v);
                  setYtKeySaved(false);
                }}
                show={showYtKey}
                onToggleShow={() => setShowYtKey((p) => !p)}
                saved={ytKeySaved}
                onSave={handleSaveYtKey}
                onClear={handleClearYtKey}
                placeholder="AIzaSy... 형태의 API 키"
                hint="Google Cloud Console에서 YouTube Data API v3 키 발급"
              />

              {/* Gemini API Key */}
              <ApiKeyField
                label="Google AI Studio (Gemini)"
                icon={<Sparkles className="size-3.5" />}
                value={geminiApiKey}
                onChange={(v) => {
                  setGeminiApiKey(v);
                  setGeminiKeySaved(false);
                }}
                show={showGeminiKey}
                onToggleShow={() => setShowGeminiKey((p) => !p)}
                saved={geminiKeySaved}
                onSave={handleSaveGeminiKey}
                onClear={handleClearGeminiKey}
                placeholder="AIzaSy... 형태의 API 키"
                hint="aistudio.google.com에서 Gemini API 키 발급"
              />
            </div>
          </section>

          {/* ── Channel Grid ── */}
          <ChannelGrid
            channels={channels}
            selectedIds={selectedIds}
            onToggle={toggleChannel}
            onSelectAll={selectAll}
            onDeselectAll={deselectAll}
            onSelectCategory={selectCategory}
            onDeselectCategory={deselectCategory}
            onAddChannel={addChannel}
            onDeleteChannel={deleteChannel}
          />

          {/* ── Filters ── */}
          <FilterPanel
            videoTypes={videoTypes}
            onToggleVideoType={toggleVideoType}
            minViews={minViews}
            onMinViewsChange={setMinViews}
            trackingEnabled={trackingEnabled}
            onTrackingToggle={handleTrackingToggle}
            refreshInterval={refreshInterval}
            onRefreshIntervalChange={setRefreshInterval}
          />

          {/* Auto-tracking status bar */}
          {isAutoTracking && (
            <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/[0.04] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <RefreshCw
                  className="size-4 animate-spin text-primary"
                  style={{ animationDuration: "3s" }}
                />
                <span className="text-sm font-medium text-foreground">
                  자동 추적 활성화됨
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  다음 수집까지
                </span>
                <span className="min-w-[60px] rounded-md bg-primary/15 px-2.5 py-1 text-center text-xs font-bold tabular-nums text-primary">
                  {formatCountdown(nextRefreshIn)}
                </span>
              </div>
            </div>
          )}

          {/* ── Start Button ── */}
          <button
            type="button"
            onClick={handleStart}
            disabled={isCollecting}
            className="group relative flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-primary text-base font-bold text-primary-foreground transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99]"
          >
            {isCollecting ? (
              <>
                <Loader2 className="size-5 animate-spin" />
                <span>{progressMsg || "데이터 수집 중..."}</span>
              </>
            ) : (
              <>
                <Zap className="size-5" />
                데이터 수집 시작
              </>
            )}
            {!isCollecting && (
              <span className="absolute inset-0 rounded-xl border border-primary/50 opacity-0 transition-opacity group-hover:opacity-100" />
            )}
          </button>

          {/* Progress */}
          {isCollecting && progressMsg && (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary/5 py-3">
              <Loader2 className="size-4 animate-spin text-primary" />
              <p className="text-sm text-primary">{progressMsg}</p>
            </div>
          )}

          {/* ── Results + Analysis Panel (two-column on large) ── */}
          {result ? (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
              {/* Left: Video results */}
              <VideoResults
                videos={result.videos}
                totalFetched={result.totalFetched}
                filteredCount={result.filteredCount}
                errors={result.errors}
              />

              {/* Right: AI Analysis panel */}
              <div className="flex flex-col gap-4">
                <AnalysisPanel
                  geminiApiKey={geminiApiKey}
                  videos={result.videos}
                />
              </div>
            </div>
          ) : (
            <p className="text-center text-xs text-muted-foreground">
              {"API 키를 입력하고 채널을 선택한 후, '데이터 수집 시작' 버튼을 눌러 실제 YouTube 데이터를 불러오세요."}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────
// Reusable API Key Input Sub-component
// ─────────────────────────────────────────────

interface ApiKeyFieldProps {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggleShow: () => void;
  saved: boolean;
  onSave: () => void;
  onClear: () => void;
  placeholder: string;
  hint: string;
}

function ApiKeyField({
  label,
  icon,
  value,
  onChange,
  show,
  onToggleShow,
  saved,
  onSave,
  onClear,
  placeholder,
  hint,
}: ApiKeyFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-primary">{icon}</span>
        <span className="text-xs font-semibold text-foreground">{label}</span>
        {saved && (
          <span className="flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
            <ShieldCheck className="size-2.5" />
            저장됨
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <input
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="h-10 w-full rounded-lg border border-border bg-secondary/50 pl-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={onToggleShow}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            aria-label={show ? "숨기기" : "보기"}
          >
            {show ? (
              <EyeOff className="size-3.5" />
            ) : (
              <Eye className="size-3.5" />
            )}
          </button>
        </div>
        {/* Save button */}
        {value.trim() && !saved && (
          <button
            type="button"
            onClick={onSave}
            className="flex h-10 shrink-0 items-center gap-1 rounded-lg bg-primary/15 border border-primary/30 px-3 text-xs font-semibold text-primary transition-all hover:bg-primary/25"
          >
            <ShieldCheck className="size-3.5" />
            저장
          </button>
        )}
        {/* Clear button */}
        {saved && (
          <button
            type="button"
            onClick={onClear}
            className="flex h-10 shrink-0 items-center gap-1 rounded-lg border border-destructive/30 bg-destructive/10 px-3 text-xs font-semibold text-destructive transition-all hover:bg-destructive/20"
          >
            <Trash2 className="size-3.5" />
            삭제
          </button>
        )}
      </div>
      <p className="text-[10px] text-muted-foreground leading-relaxed">
        {hint}
      </p>
    </div>
  );
}
