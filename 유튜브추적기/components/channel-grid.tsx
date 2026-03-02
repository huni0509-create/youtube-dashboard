"use client";

import { useState } from "react";
import { Users, Plus, X, Check, ChevronsUpDown } from "lucide-react";
import type { ChannelInfo } from "@/lib/youtube-api";
import { CATEGORIES } from "@/lib/channels-data";

interface ChannelGridProps {
  channels: ChannelInfo[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onSelectCategory: (category: string) => void;
  onDeselectCategory: (category: string) => void;
  onAddChannel: (handle: string) => void;
  onDeleteChannel: (id: string) => void;
}

export function ChannelGrid({
  channels,
  selectedIds,
  onToggle,
  onSelectAll,
  onDeselectAll,
  onSelectCategory,
  onDeselectCategory,
  onAddChannel,
  onDeleteChannel,
}: ChannelGridProps) {
  const [newHandle, setNewHandle] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(CATEGORIES)
  );

  const toggleCategoryExpand = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleAdd = () => {
    if (newHandle.trim()) {
      onAddChannel(newHandle);
      setNewHandle("");
    }
  };

  const allCategories = [
    ...CATEGORIES,
    ...new Set(
      channels
        .filter((c) => !CATEGORIES.includes(c.category))
        .map((c) => c.category)
    ),
  ];

  return (
    <section
      aria-label="채널 선택"
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2">
          <Users className="size-4 text-primary" />
          <h2 className="text-sm font-bold text-foreground">채널 선택</h2>
          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
            {selectedIds.size}/{channels.length}
          </span>
        </div>
        <div className="ml-auto flex gap-1.5">
          <button
            type="button"
            onClick={onSelectAll}
            className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
          >
            전체 선택
          </button>
          <button
            type="button"
            onClick={onDeselectAll}
            className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
          >
            전체 해제
          </button>
        </div>
      </div>

      {/* Add Channel */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          value={newHandle}
          onChange={(e) => setNewHandle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="@핸들 또는 채널명 입력"
          className="h-9 flex-1 rounded-lg border border-border bg-secondary/50 px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="flex h-9 items-center gap-1 rounded-lg bg-primary/15 border border-primary/30 px-3 text-xs font-semibold text-primary transition-all hover:bg-primary/25"
        >
          <Plus className="size-3.5" />
          추가
        </button>
      </div>

      {/* Categories */}
      <div className="flex flex-col gap-3">
        {allCategories.map((category) => {
          const catChannels = channels.filter((c) => c.category === category);
          const selectedCount = catChannels.filter((c) =>
            selectedIds.has(c.id)
          ).length;
          const isExpanded = expandedCategories.has(category);
          const allSelected = selectedCount === catChannels.length;

          return (
            <div key={category} className="rounded-lg border border-border/60">
              <div className="flex items-center gap-2 px-3 py-2">
                <button
                  type="button"
                  onClick={() => toggleCategoryExpand(category)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
                >
                  <ChevronsUpDown className="size-3.5 text-muted-foreground" />
                  {category}
                </button>
                <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  {selectedCount}/{catChannels.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    allSelected
                      ? onDeselectCategory(category)
                      : onSelectCategory(category)
                  }
                  className="ml-auto text-[10px] font-medium text-primary hover:underline"
                >
                  {allSelected ? "해제" : "전체"}
                </button>
              </div>
              {isExpanded && (
                <div className="flex flex-wrap gap-1.5 px-3 pb-3">
                  {catChannels.map((ch) => {
                    const isSelected = selectedIds.has(ch.id);
                    const isCustom = ch.id.startsWith("custom_");
                    return (
                      <div key={ch.id} className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onToggle(ch.id)}
                          className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all ${
                            isSelected
                              ? "bg-primary/15 text-primary border border-primary/30"
                              : "bg-secondary text-muted-foreground border border-transparent hover:bg-accent hover:text-foreground"
                          }`}
                        >
                          {isSelected && <Check className="size-3" />}
                          {ch.name}
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteChannel(ch.id)}
                            className="rounded p-0.5 text-muted-foreground hover:text-destructive transition-colors"
                            aria-label={`${ch.name} 삭제`}
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
