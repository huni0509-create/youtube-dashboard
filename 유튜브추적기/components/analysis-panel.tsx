"use client";

import { useState, useCallback } from "react";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";

interface AnalysisPanelProps {
  geminiApiKey: string;
  videos: any[];
}

export function AnalysisPanel({ geminiApiKey, videos }: AnalysisPanelProps) {
  const [analysis, setAnalysis] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = useCallback(async () => {
    if (!geminiApiKey.trim()) {
      alert("Gemini API 키를 입력해주세요.");
      return;
    }
    if (videos.length === 0) {
      alert("분석할 영상이 없습니다.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysis("");

    try {
      const videoSummary = videos
        .slice(0, 20)
        .map(
          (v, i) =>
            `${i + 1}. "${v.title}" (채널: ${v.channelName}, 조회수: ${v.views.toLocaleString()}, 숏폼: ${v.isShorts ? "O" : "X"})`
        )
        .join("\n");

      const prompt = `다음은 한국 정치 관련 YouTube 채널들의 최근 인기 영상 목록입니다. 이 데이터를 분석하여 다음 항목들을 정리해주세요:

1. **주요 트렌드 키워드** (상위 5개)
2. **가장 주목할 영상 TOP 3** (선정 이유 포함)
3. **진보/보수 진영별 관심사 비교**
4. **숏폼 vs 롱폼 성과 비교**
5. **전체적인 여론 흐름 요약** (2-3문장)

영상 데이터:
${videoSummary}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await res.json();

      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        setAnalysis(data.candidates[0].content.parts[0].text);
      } else {
        throw new Error("AI 응답을 파싱할 수 없습니다.");
      }
    } catch (err: any) {
      setAnalysis(`분석 오류: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  }, [geminiApiKey, videos]);

  const handleCopy = useCallback(() => {
    if (!analysis) return;
    navigator.clipboard.writeText(analysis);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [analysis]);

  return (
    <section
      aria-label="AI 분석"
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="size-4 text-primary" />
        <h2 className="text-sm font-bold text-foreground">AI 트렌드 분석</h2>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
          Gemini 2.0 Flash
        </span>
      </div>

      <button
        type="button"
        onClick={handleAnalyze}
        disabled={isAnalyzing}
        className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary/15 border border-primary/30 py-2.5 text-xs font-bold text-primary transition-all hover:bg-primary/25 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="size-3.5 animate-spin" />
            분석 중...
          </>
        ) : (
          <>
            <Sparkles className="size-3.5" />
            AI 분석 시작
          </>
        )}
      </button>

      {analysis && (
        <div className="relative">
          <div className="max-h-[500px] overflow-y-auto rounded-lg border border-border bg-secondary/30 p-4">
            <div className="prose prose-sm max-w-none text-foreground">
              {analysis.split("\n").map((line, i) => {
                if (line.startsWith("**") && line.endsWith("**")) {
                  return (
                    <h3
                      key={i}
                      className="mt-3 mb-1.5 text-xs font-bold text-primary"
                    >
                      {line.replace(/\*\*/g, "")}
                    </h3>
                  );
                }
                if (line.trim() === "") return <br key={i} />;
                return (
                  <p key={i} className="mb-1 text-xs leading-relaxed text-foreground">
                    {line}
                  </p>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-card border border-border px-2 py-1 text-[10px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {copied ? (
              <>
                <Check className="size-3 text-primary" />
                복사됨
              </>
            ) : (
              <>
                <Copy className="size-3" />
                복사
              </>
            )}
          </button>
        </div>
      )}

      {!analysis && !isAnalyzing && (
        <p className="text-center text-[11px] text-muted-foreground leading-relaxed">
          {"수집된 영상 데이터를 기반으로 Gemini AI가 정치 트렌드를 분석합니다. Gemini API 키가 필요합니다."}
        </p>
      )}
    </section>
  );
}
