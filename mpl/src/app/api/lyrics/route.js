// src/app/api/lyrics/route.js
import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const geniusUrl = searchParams.get('url');

  if (!geniusUrl) {
    return NextResponse.json({ error: 'Genius URL이 필요합니다.' }, { status: 400 });
  }

  try {
    // 1. Genius 가사 페이지 HTML 가져오기 (봇 차단 우회를 위해 User-Agent 설정)
    const response = await fetch(geniusUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    const html = await response.text();
    const $ = cheerio.load(html);

    // 2. Genius 가사 박스 추출 (최신 레이아웃 selector 대응)
    let lyricsHtml = $('div[class^="Lyrics__Container"]').html();
    if (!lyricsHtml) {
      lyricsHtml = $('.lyrics').html(); // 구버전 레이아웃 백업
    }

    if (!lyricsHtml) {
      return NextResponse.json({ error: '가사 데이터를 찾을 수 없습니다.' }, { status: 404 });
    }

    // <br> 태그를 줄바꿈(\n)으로 변경 후 순수 텍스트만 추출
    const cleanHtml = lyricsHtml.replace(/<br\s*\/?>/gi, '\n');
    const textWithTags = cheerio.load(cleanHtml).text();

    // 줄바꿈 기준으로 쪼개고 빈 줄 제거
    const lines = textWithTags.split('\n').map(line => line.trim()).filter(Boolean);

    // 3. 줄 단위 실시간 번역 파이프라인
    const lyricsData = await Promise.all(
      lines.map(async (line) => {
        // [Chorus], [Verse] 같은 구조 태그는 번역하지 않고 원문 그대로 노출
        if (line.startsWith('[') && line.endsWith(']')) {
          return { en: line, ko: line, isTag: true };
        }

        // 무료 구글 번역 API 엔드포인트 활용 (비용 0원, 무제한)
        try {
          const translateRes = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ko&dt=t&q=${encodeURIComponent(line)}`
          );
          const translateJson = await translateRes.json();
          const koText = translateJson[0].map(item => item[0]).join('');
          
          return { en: line, ko: koText, isTag: false };
        } catch (error) {
          return { en: line, ko: '번역을 불러오지 못했습니다.', isTag: false };
        }
      })
    );

    // 프론트엔드가 바로 사용할 수 있도록 데이터 반환
    return NextResponse.json({ lyricsData });

  } catch (error) {
    return NextResponse.json({ error: '서버 에러가 발생했습니다.' }, { status: 500 });
  }
}