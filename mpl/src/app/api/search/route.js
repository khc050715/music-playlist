// src/app/api/search/route.js
import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  const format = searchParams.get('format') || 'json'; // json 또는 xml 포맷 지원

  if (!query) {
    return NextResponse.json({ error: '검색어가 필요합니다.' }, { status: 400 });
  }

  try {
    // 1. 병렬 Fetching을 위한 Promise 배열 셋업 (속도 2배 향상)
    const geniusPromise = fetch(`https://api.genius.com/search?q=${encodeURIComponent(query)}`, {
      headers: { Authorization: `Bearer ${process.env.GENIUS_ACCESS_TOKEN}` },
    }).then(res => res.json());

    const youtubeQuery = `${query} official audio`;
    const youtubePromise = fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(youtubeQuery)}&type=video&maxResults=1&key=${process.env.YOUTUBE_API_KEY}`)
      .then(res => res.json());

    // 2. 두 API 동시 실행 및 대기
    const [geniusData, youtubeData] = await Promise.all([geniusPromise, youtubePromise]);

    // 데이터 추출
    const topHit = geniusData.response?.hits[0]?.result;
    const geniusUrl = topHit ? topHit.url : null;
    const title = topHit ? topHit.title : query;
    const artist = topHit ? topHit.primary_artist?.name : '';
    const youtubeId = youtubeData.items?.[0]?.id?.videoId || null;

    // 3. 요청된 포맷(XML 또는 JSON)에 맞추어 응답 반환
    if (format === 'xml') {
      const xmlResponse = `<?xml version="1.0" encoding="UTF-8"?>
<result>
  <title><![CDATA[${title}]]></title>
  <artist><![CDATA[${artist}]]></artist>
  <geniusUrl><![CDATA[${geniusUrl}]]></geniusUrl>
  <youtubeId><![CDATA[${youtubeId}]]></youtubeId>
</result>`;
      return new NextResponse(xmlResponse, { 
        headers: { 'Content-Type': 'application/xml; charset=utf-8' } 
      });
    }

    // 기본 응답은 JSON
    return NextResponse.json({ title, artist, geniusUrl, youtubeId });

  } catch (error) {
    return NextResponse.json({ error: 'API 조회 중 오류가 발생했습니다.' }, { status: 500 });
  }
}