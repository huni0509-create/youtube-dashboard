"use client";

import { SlidersHorizontal, Film, Clapperboard, Timer } from "lucide-react";

interface FilterPanelProps {
  videoTypes: Set<"longform" | "shorts">;
  onToggleVideoType: (type: "longform" | "shorts") => void;
  minViews: number;
  onMinViewsChange: (v: number) => void;
  trackingEnabled: boolean;
  onTrackingToggle: () => void;
  refreshInterval: number;
  onRefreshIntervalChange: (v: number) => void;
}

const VIEW_PRESETS = [
  { label: "1만+", value: 10000 },
  { label: "5만+", value: 50000 },
  { label: "10만+", value: 100000 },
  { label: "50만+", value: 500000 },
  { label: "100만+", value: 1000000 },
];

const INTERVAL_PRESETS = [
  { label: "30초", value: 30 },
  { label: "1분", value: 60 },
  { label: "5분", value: 300 },
  { label: "10분", value: 600 },
  { label: "30분", value: 1800 },
];

export function FilterPanel({
  videoTypes,
  onToggleVideoType,
  minViews,
  onMinViewsChange,
  trackingEnabled,
  onTrackingToggle,
  refreshInterval,
  onRefreshIntervalChange,
}: FilterPanelProps) {
  return (
    <section
      aria-label="필터 설정"
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal className="size-4 text-primary" />
        <h2 className="text-sm font-bold text-foreground">필터 설정</h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Video Type */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-foreground">
            영상 타입
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onToggleVideoType("longform")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-all ${
                videoTypes.has("longform")
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground border border-transparent"
              }`}
            >
              <Film className="size-3.5" />
              롱폼
            </button>
            <button
              type="button"
              onClick={() => onToggleVideoType("shorts")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-all ${
                videoTypes.has("shorts")
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground border border-transparent"
              }`}
            >
              <Clapperboard className="size-3.5" />
              쇼츠
            </button>
          </div>
        </div>

        {/* Min Views */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-foreground">
            최소 조회수
          </span>
          <div className="flex flex-wrap gap-1.5">
            {VIEW_PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => onMinViewsChange(p.value)}
                className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-all ${
                  minViews === p.value
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "bg-secondary text-muted-foreground border border-transparent hover:bg-accent"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Auto Tracking */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-foreground">
            자동 추적
          </span>
          <button
            type="button"
            onClick={onTrackingToggle}
            className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-all ${
              trackingEnabled
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-secondary text-muted-foreground border border-transparent"
            }`}
          >
            <Timer className="size-3.5" />
            {trackingEnabled ? "활성화됨" : "비활성화"}
          </button>
        </div>

        {/* Refresh Interval */}
        {trackingEnabled && (
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-foreground">
              수집 주기
            </span>
            <div className="flex flex-wrap gap-1.5">
              {INTERVAL_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => onRefreshIntervalChange(p.value)}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-all ${
                    refreshInterval === p.value
                      ? "bg-primary/15 text-primary border border-primary/30"
                      : "bg-secondary text-muted-foreground border border-transparent hover:bg-accent"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
