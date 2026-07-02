// src/components/PlayerController.jsx
'use client';

import { useState, useEffect, useRef } from 'react';

export default function PlayerController({ youtubeId = '4NRXx6U8ABQ' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const playerRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    // 유튜브 Iframe API 스크립트 로드
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    // API 로드 완료 시 플레이어 초기화 등록
    window.onYouTubeIframeAPIReady = () => {
      initPlayer();
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    }

    return () => clearInterval(intervalRef.current);
  }, [youtubeId]);

  const initPlayer = () => {
    playerRef.current = new window.YT.Player('youtube-hidden-player', {
      videoId: youtubeId,
      events: {
        onReady: (event) => {
          setDuration(event.target.getDuration());
        },
        onStateChange: (event) => {
          // 재생 중(1)일 때만 프로그레스 바 갱신 리스너 가동
          if (event.data === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true);
            startProgressLoop();
          } else {
            setIsPlaying(false);
            clearInterval(intervalRef.current);
          }
        },
      },
    });
  };

  const startProgressLoop = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime());
      }
    }, 500);
  };

  const togglePlay = () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  };

  const handleProgressChange = (e) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (playerRef.current && playerRef.current.seekTo) {
      playerRef.current.seekTo(newTime, true);
    }
  };

  // 초 단위를 00:00 포맷으로 변환
  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full p-6 bg-zinc-950/80 backdrop-blur-md border-r border-zinc-800 flex flex-col justify-between text-zinc-100">
      {/* 꼼수 존: 유튜브 비디오는 1px 투명 박스로 숨겨서 오디오만 재생되게 처리 */}
      <div className="absolute opacity-0 pointer-events-none w-px h-px overflow-hidden">
        <div id="youtube-hidden-player" />
      </div>

      {/* 상단 앨범 정보 및 리모컨 */}
      <div className="space-y-6 flex-1 flex flex-col justify-center items-center">
        {/* 미니멀한 가상 앨범 커버 이미지 오브제 */}
        <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-amber-400 to-purple-600 shadow-2xl flex items-center justify-center animate-spin-slow">
          <span className="text-4xl">🎵</span>
        </div>

        <div className="text-center space-y-1">
          <h4 className="text-xl font-bold tracking-tight">Playing from Cosmos</h4>
          <p className="text-sm text-zinc-400">Click a star to change track</p>
        </div>

        {/* 재생 제어 메인 버튼 */}
        <button
          onClick={togglePlay}
          className="w-16 h-16 rounded-full bg-amber-400 text-black font-bold text-xl flex items-center justify-center shadow-lg hover:bg-amber-300 active:scale-95 transition-all"
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
      </div>

      {/* 하단 커스텀 프로그레스 바 (재생 바) */}
      <div className="space-y-2">
        <input
          type="range"
          min="0"
          max={duration || 100}
          value={currentTime}
          onChange={handleProgressChange}
          className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
        />
        <div className="flex justify-between text-xs text-zinc-500 font-mono">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}