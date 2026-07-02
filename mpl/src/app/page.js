// src/app/page.js
'use client';

import { useState, useEffect } from 'react';
import PlayerController from '@/components/PlayerController';
import ConstellationCanvas from '@/components/ConstellationCanvas';
import LyricsViewer from '@/components/LyricsViewer';

export default function Home() {
  const [selectedSong, setSelectedSong] = useState(null);
  const [lyricsData, setLyricsData] = useState([]);
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);

  // 성좌에서 별(곡)을 클릭했을 때 실행되는 함수
  const handleSelectSong = (songNode) => {
    setSelectedSong(songNode);
  };

  // 선택된 곡이 바뀔 때마다 백엔드 API를 호출하여 가사 크롤링 및 번역 진행
  useEffect(() => {
    if (!selectedSong || !selectedSong.geniusUrl) return;

    async function fetchLyrics() {
      setIsLoadingLyrics(true);
      setLyricsData([]); // 이전 가사 초기화
      try {
        const res = await fetch(`/api/lyrics?url=${encodeURIComponent(selectedSong.geniusUrl)}`);
        const data = await res.json();
        if (data.lyricsData) {
          setLyricsData(data.lyricsData);
        } else {
          setLyricsData([{ en: '가사를 불러오지 못했습니다.', ko: 'URL을 확인해주세요.' }]);
        }
      } catch (error) {
        setLyricsData([{ en: '서버 연결 실패', ko: '오류가 발생했습니다.' }]);
      } finally {
        setIsLoadingLyrics(false);
      }
    }

    fetchLyrics();
  }, [selectedSong]);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-black flex">
      
      {/* 1. 좌측 서브 날개: 오디오 컨트롤러 (전체 화면의 25% 차지) */}
      <div className="w-[25%] h-full z-20">
        <PlayerController youtubeId={selectedSong?.youtubeId || ''} />
      </div>

      {/* 2. 중앙 메인: 성좌 인터랙티브 맵 (전체 화면의 50% 차지) */}
      <div className="w-[50%] h-full z-10">
        <ConstellationCanvas onSelectSong={handleSelectSong} />
      </div>

      {/* 3. 우측 서브 날개: 가사 번역 뷰어 (전체 화면의 25% 차지) */}
      <div className="w-[25%] h-full z-20">
        {isLoadingLyrics ? (
          // 로딩 중 UI 연출
          <div className="h-full flex items-center justify-center bg-zinc-950/80 border-l border-zinc-800 text-zinc-400">
            <div className="flex flex-col items-center space-y-2">
              <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-mono">Cosmos Translating...</p>
            </div>
          </div>
        ) : (
          // 가사 렌더링
          <LyricsViewer lyricsData={lyricsData} />
        )}
      </div>

    </main>
  );
}