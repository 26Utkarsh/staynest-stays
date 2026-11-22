import React, { useRef, useState, useEffect } from 'react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  sheen?: boolean;
  onClick?: () => void;
}

export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 6,
  sheen = true,
  onClick,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);
  const [transformStyle, setTransformStyle] = useState<string>('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  const [sheenPos, setSheenPos] = useState<{ x: number; y: number; opacity: number }>({
    x: 50,
    y: 50,
    opacity: 0,
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const media = window.matchMedia('(hover: hover) and (pointer: fine)');
      setCanHover(media.matches);

      const listener = (e: MediaQueryListEvent) => setCanHover(e.matches);
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    }
  }, []);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!canHover || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const normX = x / rect.width;
    const normY = y / rect.height;

    const rotX = -((normY - 0.5) * (maxTilt * 2));
    const rotY = (normX - 0.5) * (maxTilt * 2);

    setTransformStyle(`perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`);
    setSheenPos({
      x: normX * 100,
      y: normY * 100,
      opacity: 1,
    });
  }

  function handleMouseLeave() {
    if (!canHover) return;
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setSheenPos((prev) => ({ ...prev, opacity: 0 }));
  }

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative select-none transition-transform duration-200 ease-out active:scale-[0.98] ${className}`}
      style={{
        transform: canHover ? transformStyle : undefined,
        transformStyle: 'preserve-3d',
        willChange: canHover ? 'transform' : 'auto',
      }}
    >
      <div style={{ transform: 'translateZ(0px)', transformStyle: 'preserve-3d' }}>
        {children}
      </div>

      {sheen && canHover && (
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300 z-20"
          style={{
            opacity: sheenPos.opacity,
            background: `radial-gradient(circle at ${sheenPos.x}% ${sheenPos.y}%, rgba(0, 110, 254, 0.22) 0%, transparent 65%)`,
          }}
        />
      )}
    </div>
  );
}
