// lib/youtube-api.ts

export interface ChannelInfo {
  id: string;
  handle: string;
  name: string;
  category: string;
}

export interface CollectionResult {
  videos: any[];
  totalFetched: number;
  filteredCount: number;
  errors: string[];
}

export async function startDataCollection(
  params: { channels: ChannelInfo[]; videoTypes: string[]; minViews: number },
  apiKey: string,
  onProgress: (msg: string) => void
): Promise<CollectionResult> {
  const allVideos: any[] = [];
  const errors: string[] = [];
  let totalFetched = 0;

  for (const channel of params.channels) {
    try {
      onProgress(`${channel.name} 채널 데이터를 불러오는 중...`);

      // 1단계: 핸들(@)을 이용해 채널 ID와 업로드 재생목록 ID(uploads) 가져오기
      // 'forHandle' 파라미터를 사용하여 @핸들 기반 검색을 수행합니다.
      const handle = channel.handle.replace('@', '');
      const channelUrl = `https://www.googleapis.com/youtube/v3/channels?part=contentDetails,id&forHandle=${handle}&key=${apiKey}`;
      
      const channelRes = await fetch(channelUrl);
      const channelData = await channelRes.json();

      if (!channelData.items || channelData.items.length === 0) {
        throw new Error(`채널 정보를 찾을 수 없습니다. (핸들: ${channel.handle})`);
      }

      const uploadsPlaylistId = channelData.items[0].contentDetails.relatedPlaylists.uploads;

      // 2단계: 업로드 재생목록에서 최신 영상 리스트 가져오기
      const playlistUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${uploadsPlaylistId}&maxResults=10&key=${apiKey}`;
      
      const playlistRes = await fetch(playlistUrl);
      const playlistData = await playlistRes.json();

      if (!playlistData.items) throw new Error("영상 목록을 가져오지 못했습니다.");

      const videoIds = playlistData.items.map((item: any) => item.contentDetails.videoId).join(',');

      // 3단계: 각 영상의 상세 통계(조회수, 재생시간) 가져오기
      const videoStatsUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails,snippet&id=${videoIds}&key=${apiKey}`;
      
      const statsRes = await fetch(videoStatsUrl);
      const statsData = await statsRes.json();

      // 4단계: 조회수 및 숏폼/롱폼 필터링
      for (const video of statsData.items) {
        totalFetched++;
        const viewCount = parseInt(video.statistics.viewCount);
        
        // 숏폼 여부 판단 (ISO 8601 duration 형식 분석: PT1M -> 1분)
        const duration = video.contentDetails.duration;
        const isShorts = duration.includes('S') && !duration.includes('M') && !duration.includes('H'); // 아주 단순화된 1분 미만 판별

        const typeMatch = (params.videoTypes.includes('shorts') && isShorts) || 
                          (params.videoTypes.includes('longform') && !isShorts);
        
        if (viewCount >= params.minViews && typeMatch) {
          allVideos.push({
            id: video.id,
            title: video.snippet.title,
            thumbnail: video.snippet.thumbnails.medium.url,
            views: viewCount,
            publishedAt: video.snippet.publishedAt,
            channelName: channel.name,
            duration: duration,
            isShorts: isShorts
          });
        }
      }
    } catch (err: any) {
      console.error(err);
      errors.push(`${channel.name}: ${err.message}`);
    }
  }

  // 조회수 높은 순으로 정렬
  allVideos.sort((a, b) => b.views - a.views);

  return {
    videos: allVideos,
    totalFetched,
    filteredCount: allVideos.length,
    errors
  };
}
