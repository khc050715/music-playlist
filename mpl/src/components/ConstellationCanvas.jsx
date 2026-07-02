// src/components/ConstellationCanvas.jsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

// 초기 더미 데이터 (플레이리스트 행성 1개와 팝송 별 2개)
const initialNodes = [
  { id: 'playlist-1', type: 'planet', title: '새벽 감성 팝송', x: 200, y: 200, description: '비 올 때 듣는 곡들' },
  { id: 'song-1', type: 'star', title: 'Blinding Lights', x: 150, y: 350, parentId: 'playlist-1' },
  { id: 'song-2', type: 'star', title: 'Yesterday', x: 350, y: 150, parentId: 'playlist-1' },
];

export default function ConstellationCanvas({ onSelectSong }) {
  const [nodes, setNodes] = useState([]);

  // 컴포넌트 마운트 시 브라우저에서 기존 별자리 위치 불러오기
  useEffect(() => {
    const savedNodes = localStorage.getItem('my_cosmos_nodes');
    if (savedNodes) {
      setNodes(JSON.parse(savedNodes));
    } else {
      setNodes(initialNodes);
    }
  }, []);

  // 드래그가 끝났을 때 좌표를 업데이트하고 저장하는 함수
  const handleDragEnd = (id, info) => {
    const updatedNodes = nodes.map((node) => {
      if (node.id === id) {
        // 현재 위치에 드래그 움직임만큼 더해서 새 좌표 계산
        return {
          ...node,
          x: node.x + info.offset.x,
          y: node.y + info.offset.y,
        };
      }
      return node;
    });

    setNodes(updatedNodes);
    localStorage.setItem('my_cosmos_nodes', JSON.stringify(updatedNodes));
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      {/* 우주 배경 별무리 효과 (미니멀 연출) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-900 via-black to-black opacity-80" />

      {/* 성좌 오브제들을 담는 거대한 캔버스 영역 */}
      <div className="absolute inset-0 w-full h-full">
        {nodes.map((node) => {
          const isPlanet = node.type === 'planet';

          return (
            <motion.div
              key={node.id}
              drag
              dragMomentum={false}
              onDragEnd={(event, info) => handleDragEnd(node.id, info)}
              style={{ left: node.x, top: node.y }}
              className="absolute cursor-grab active:cursor-grabbing flex flex-col items-center justify-center z-10"
            >
              {isPlanet ? (
                // 🪐 플레이리스트 행성 UI
                <div className="group flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 shadow-[0_0_20px_rgba(168,85,247,0.5)] transition-transform group-hover:scale-110 duration-300" />
                  <span className="mt-2 text-sm font-bold text-purple-200 drop-shadow">{node.title}</span>
                  <span className="text-xs text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">{node.description}</span>
                </div>
              ) : (
                // 🌟 팝송 별 UI
                <div 
                  onClick={() => onSelectSong && onSelectSong(node)}
                  className="group flex flex-col items-center"
                >
                  <div className="w-6 h-6 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.8)] animate-pulse transition-transform group-hover:scale-125" />
                  <span className="mt-1 text-xs text-zinc-400 group-hover:text-amber-300 transition-colors">{node.title}</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}