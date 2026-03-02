import type { ChannelInfo } from "./youtube-api";

export const CHANNELS: ChannelInfo[] = [
  // 뉴스 채널
  { id: "news_1", handle: "@MBCNEWS11", name: "MBC 뉴스", category: "뉴스 채널" },
  { id: "news_2", handle: "@Jtvnews2021", name: "JTV뉴스", category: "뉴스 채널" },
  { id: "news_3", handle: "@g1tvnews", name: "G1 News", category: "뉴스 채널" },

  // 공식 채널
  { id: "off_1", handle: "@KTV이매진", name: "KTV 이매진", category: "공식 채널" },
  { id: "off_2", handle: "@NATV_korea", name: "NATV 국회방송", category: "공식 채널" },
  { id: "off_3", handle: "@이재명tv", name: "이재명", category: "공식 채널" },
  { id: "off_4", handle: "@dailyminjoo", name: "델리민주", category: "공식 채널" },
  { id: "off_5", handle: "@KTV_korea", name: "KTV 국민방송", category: "공식 채널" },

  // 시사 채널
  { id: "sisa_1", handle: "@mbcradio_sisa", name: "MBC 라디오 시사", category: "시사 채널" },
  { id: "sisa_2", handle: "@maebulshow", name: "매불쇼", category: "시사 채널" },
  { id: "sisa_3", handle: "@gyeomsonisnothing", name: "겸손은 힘들다", category: "시사 채널" },
  { id: "sisa_4", handle: "@취재편의점", name: "장윤선의 취재편의점", category: "시사 채널" },
  { id: "sisa_5", handle: "@SPEAKS_TV", name: "스픽스", category: "시사 채널" },
  { id: "sisa_6", handle: "@daeannews", name: "대안뉴스", category: "시사 채널" },
  { id: "sisa_7", handle: "@HankyorehTV", name: "뉴스다이브", category: "시사 채널" },
  { id: "sisa_8", handle: "@sisaineditor", name: "시사IN", category: "시사 채널" },
  { id: "sisa_9", handle: "@choikyTV", name: "최경영TV", category: "시사 채널" },
  { id: "sisa_10", handle: "@사장남천동", name: "사장남천동", category: "시사 채널" },
  { id: "sisa_11", handle: "@kangsungbumTV", name: "강성범tv", category: "시사 채널" },
  { id: "sisa_12", handle: "@여의도옆문래동", name: "여의도 옆 문래동", category: "시사 채널" },
  { id: "sisa_13", handle: "@백운기의정어리TV", name: "백운기의 정어리TV", category: "시사 채널" },
  { id: "sisa_14", handle: "@봉지욱기자", name: "봉지욱의 오프더레코드", category: "시사 채널" },
  { id: "sisa_15", handle: "@DHLeeTV", name: "이동형TV", category: "시사 채널" },
];

export const CATEGORIES = [...new Set(CHANNELS.map((c) => c.category))];
