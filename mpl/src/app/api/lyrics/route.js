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
    // 1. Genius 가사 페이지 크롤링
    const response = await fetch(geniusUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });
    const html = await response.text();
    const $ = cheerio.load(html);

    let lyricsHtml = $('div[class^="Lyrics__Container"]').html() || $('.lyrics').html();
    if (!lyricsHtml) return NextResponse.json({ error: '가사를 찾을 수 없습니다.' }, { status: 404 });

    const cleanHtml = lyricsHtml.replace(/<br\s*\/?>/gi, '\n');
    const textWithTags = cheerio.load(cleanHtml).text();
    const lines = textWithTags.split('\n').map(line => line.trim()).filter(Boolean);

    // 2. 구조 태그 분리 및 번역용 텍스트 합치기 (Batching)
    const translateLines = [];
    const resultMapping = [];

    lines.forEach((line, index) => {
      if (line.startsWith('[') && line.endsWith(']')) {
        resultMapping.push({ en: line, ko: line, isTag: true });
      } else {
        translateLines.push(line);
        // 번역이 완료된 후 순서를 맞추기 위해 인덱스(자리)를 기억해 둡니다.
        resultMapping.push({ en: line, ko: null, isTag: false, translateIndex: translateLines.length - 1 });
      }
    });

    // 3. 구글 번역 API 단일 POST 호출 (URL 길이 제한 우회 및 차단 방지)
    const fullTextToTranslate = translateLines.join('\n');
    const translateRes = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ko&dt=t', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ q: fullTextToTranslate })
    });
    
    const translateJson = await translateRes.json();
    
    // 번역된 텍스트를 다시 줄바꿈 기준으로 분리
    const translatedText = translateJson[0].map(item => item[0]).join('');
    const translatedLinesArray = translatedText.split('\n').map(line => line.trim());

    // 4. 원본 가사와 번역본 완벽 매칭
    const lyricsData = resultMapping.map(item => {
      if (item.isTag) return { en: item.en, ko: item.ko, isTag: true };
      return { 
        en: item.en, 
        ko: translatedLinesArray[item.translateIndex] || item.en, 
        isTag: false 
      };
    });

    return NextResponse.json({ lyricsData });

  } catch (error) {
    return NextResponse.json({ error: '서버 에러가 발생했습니다.' }, { status: 500 });
  }
}