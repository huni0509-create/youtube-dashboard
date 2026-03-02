"use client";

import { useState } from "react";
import {
  Video,
  AlertCircle,
  Eye,
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface VideoResultsProps {
  videos: any[];
  totalFetched: number;
  filteredCount: number;
  errors: string[];
}

function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function parseDuration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return iso;
  const h = match[1] ? `${match[1]}:` : "";
  const m = match[2] ?? "0";
  const s = match[3] ?? "0";
  return `${h}${h ? m.padStart(2, "0") : m}:${s.padStart(2, "0")}`;
}

export function VideoResults({
  videos,
  totalFetched,
  filteredCount,
  errors,
}: VideoResultsProps) {
  const [showAll, setShowAll] = useState(false);
  const displayVideos = showAll ? videos : videos.slice(0, 20);

  return (
    <section aria-label="검색 결과" className="flex flex-col gap-4">
      {/* Summary */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <Video className="size-4 text-primary" />
          <span className="text-sm font-bold text-foreground">수집 결과</span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-secondary px-2 py-0.5">
            전체 {totalFetched}개 수집
          </span>
          <span className="rounded-full bg-primary/15 px-2 py-0.5 font-medium text-primary">
            {filteredCount}개 필터 통과
          </span>
        </div>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-destructive">
            <AlertCircle className="size-3.5" />
            오류 발생 ({errors.length}건)
          </div>
          <ul className="flex flex-col gap-1">
            {errors.map((err, i) => (
              <li key={i} className="text-[11px] text-destructive/80">
                {err}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Video list */}
      {videos.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-8">
          필터 조건에 맞는 영상이 없습니다.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {displayVideos.map((v, i) => (
            <article
              key={v.id}
              className="flex gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-accent/30"
            >
              {/* Rank */}
              <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-bold text-foreground">
                {i + 1}
              </div>

              {/* Thumbnail */}
              <div className="relative shrink-0 overflow-hidden rounded-md">
                <img
                  src={v.thumbnail}
                  alt={v.title}
                  className="size-16 object-cover sm:h-16 sm:w-28"
                  crossOrigin="anonymous"
                />
                {v.isShorts && (
                  <span className="absolute bottom-0.5 left-0.5 rounded bg-destructive/90 px-1 py-0.5 text-[9px] font-bold text-destructive-foreground">
                    Shorts
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <a
                  href={`https://youtube.com/watch?v=${v.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="line-clamp-2 text-xs font-semibold text-foreground hover:text-primary transition-colors"
                >
                  {v.title}
                  <ExternalLink className="ml-1 inline size-3 text-muted-foreground" />
                </a>
                <span className="text-[11px] text-muted-foreground">
                  {v.channelName}
                </span>
                <div className="flex flex-wrap gap-2 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-0.5">
                    <Eye className="size-3" />
                    {formatViews(v.views)}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Clock className="size-3" />
                    {parseDuration(v.duration)}
                  </span>
                  <span>{formatDate(v.publishedAt)}</span>
                </div>
              </div>
            </article>
          ))}

          {/* Show more */}
          {videos.length > 20 && (
            <button
              type="button"
              onClick={() => setShowAll((p) => !p)}
              className="flex items-center justify-center gap-1 rounded-lg border border-border bg-secondary/50 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {showAll ? (
                <>
                  <ChevronUp className="size-3.5" />
                  접기
                </>
              ) : (
                <>
                  <ChevronDown className="size-3.5" />
                  나머지 {videos.length - 20}개 더 보기
                </>
              )}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
