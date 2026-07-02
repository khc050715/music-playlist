// src/app/api/search/route.js
import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q'); // 유저가 검색한 곡 제목 + 가수명

  if (!query) {
    return NextResponse.json({ error: '검색어가 필요합니다.' }, { status: 400 });
  }

  try {
    // 1. Genius API 검색 (가사 URL 찾기)
    const geniusRes = await fetch(`https://api.genius.com/search?q=${encodeURIComponent(query)}`, {
      headers: {
        Authorization: `Bearer ${process.env.GENIUS_ACCESS_TOKEN}`,
      },
    });
    const geniusData = await geniusRes.json();
    const topHit = geniusData.response.hits[0]?.result;
    
    const geniusUrl = topHit ? topHit.url : null;
    const title = topHit ? topHit.title : query;
    const artist = topHit ? topHit.primary_artist.name : '';

    // 2. 유튜브 Data API 검색 (음원 영상 ID 찾기)
    // 정확도를 높이기 위해 검색어 뒤에 'official audio'를 강제로 붙여 검색합니다.
    const youtubeQuery = `${query} official audio`;
    const youtubeUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(youtubeQuery)}&type=video&maxResults=1&key=${process.env.YOUTUBE_API_KEY}`;
    
    const youtubeRes = await fetch(youtubeUrl);
    const youtubeData = await youtubeRes.json();
    const youtubeId = youtubeData.items?.[0]?.id?.videoId || null;

    // 3. 두 API의 결과를 조합해서 반환
    return NextResponse.json({
      title,
      artist,
      geniusUrl,
      youtubeId
    });

  } catch (error) {
    return NextResponse.json({ error: 'API 조회 중 오류가 발생했습니다.' }, { status: 500 });
  }
}