'use client';

import { useEffect, useRef } from 'react';

interface AvatarCanvasProps {
  avatarUrl: string;
  size: number;
}

export function AvatarCanvas({ avatarUrl, size }: AvatarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      // 원형 클리핑 경로 생성
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();

      // 이미지 그리기
      ctx.drawImage(img, 0, 0, size, size);
      ctx.restore();
    };

    img.onerror = () => {
      // 에러 시 기본 아바타 그리기
      ctx.fillStyle = '#e0e0e0';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#999';
      ctx.font = `${size / 3}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', size / 2, size / 2);
    };

    img.src = avatarUrl;
  }, [avatarUrl, size]);

  return (
    <canvas
      ref={canvasRef}
      className="rounded-full"
      style={{
        width: size,
        height: size,
        display: 'block',
      }}
    />
  );
}

