// src/components/LyricsViewer.jsx
'use client';

export default function LyricsViewer({ lyricsData = [] }) {
  return (
    <div className="h-full overflow-y-auto p-6 space-y-8 bg-zinc-950/80 backdrop-blur-md border-l border-zinc-800 text-zinc-100">
      {/* 가사 헤더 */}
      <div className="border-b border-zinc-800 pb-4 mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Lyrics & Translation</h3>
      </div>

      {/* 가사 리스트 */}
      <div className="space-y-6">
        {lyricsData.map((line, index) => (
          <div 
            key={index} 
            className="flex flex-col space-y-2 group cursor-pointer p-2 rounded-lg hover:bg-zinc-900/50 transition-all duration-200"
          >
            {/* 영문 가사 (학습 타겟 - 더 선명하고 크게) */}
            <p className="text-lg font-medium text-zinc-100 group-hover:text-amber-400 transition-colors duration-200 leading-relaxed">
              {line.en}
            </p>
            
            {/* 한글 번역 (보조 데이터 - 약간 흐리게 처리하여 가독성 확보) */}
            <p className="text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors duration-200 leading-relaxed">
              {line.ko}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}