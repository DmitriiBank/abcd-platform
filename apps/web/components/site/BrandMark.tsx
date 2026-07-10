'use client';

import type { PointerEvent } from 'react';
import { useEffect, useId, useState } from 'react';

type BrandMarkProps = {
  size?: 'sm' | 'md' | 'loader' | 'loader-compact';
  className?: string;
  orbit?: boolean;
};

const VIEWBOX_WIDTH = 180;
const VIEWBOX_HEIGHT = 280;

const TOOTH_MASK_PATH =
    'M90 38' +
    'C113 38 129 27 147 27' +
    'C165 27 174 48 173 72' +
    'C172 96 163 118 158 144' +
    'C150 172 149 198 142 221' +
    'C137 239 129 248 121 242' +
    // Правая сторона бифуркации — еще ниже
    'C113 236 112 222 108 202' +
    'C104 181 98 164 90 154' +

    // Левая сторона бифуркации — симметрично
    'C82 164 76 181 72 202' +
    'C68 222 67 236 59 242' +

    'C51 248 42 239 36 221' +
    'C27 198 24 172 20 144' +
    'C15 118 6 96 7 72' +
    'C6 48 15 27 33 27' +
    'C51 27 67 38 90 38Z';

const ORBIT_POINTS = [
  // Правая нижняя часть
  { x: 120, y: 233 }, // 1
  { x: 133, y: 196 }, // 2
  { x: 142, y: 140 }, // 3
  { x: 148, y: 90 },  // 4

  // Правая верхняя часть
  { x: 145, y: 47 },  // 5
  { x: 126, y: 33 },  // 6
  { x: 90, y: 29 },   // 7

  // Левая верхняя часть
  { x: 54, y: 33 },   // 8
  { x: 35, y: 47 },   // 9
  { x: 32, y: 90 },   // 10

  // Левая нижняя часть
  { x: 38, y: 140 },  // 11
  { x: 47, y: 196 },  // 12
  { x: 60, y: 233 },  // 13

  // // Внутренняя выемка между корнями
  // { x: 75, y: 188 },  // 14
  // { x: 90, y: 141 },  // 15
  // { x: 105, y: 188 }, // 16

  // Замыкание контура
  { x: 120, y: 233 },
];
const ORBIT_START_HOLD_MS = 0;
const ORBIT_DURATION_MS = 5200;

const DEFAULT_GLOW = {
  x: 126,
  y: 248,
  visible: false,
};

export function BrandMark({
  size = 'sm',
  className = '',
  orbit = false,
}: BrandMarkProps) {
  const uid = useId().replace(/:/g, '');
  // const clipId = `brand-mark-clip-${uid}`;
  // const softBlurId = `brand-mark-soft-${uid}`;
  // const ambientBlurId = `brand-mark-ambient-${uid}`;
  const maskId = `brand-mark-mask-${uid}`;
  const softBlurId = `brand-mark-soft-${uid}`;
  const ambientBlurId = `brand-mark-ambient-${uid}`;
  const featherBlurId = `brand-mark-feather-${uid}`;
  const [glow, setGlow] = useState({
    ...DEFAULT_GLOW,
    visible: orbit,
  });

  useEffect(() => {
    if (!orbit) {
      return;
    }

    let frameId = 0;
    let mounted = true;
    const startedAt = performance.now();

    const animate = (timestamp: number) => {
      if (!mounted) {
        return;
      }

      const cycleDuration = ORBIT_START_HOLD_MS + ORBIT_DURATION_MS;
      const elapsed = (timestamp - startedAt) % cycleDuration;

      if (elapsed < ORBIT_START_HOLD_MS) {
        setGlow({
          x: ORBIT_POINTS[0].x,
          y: ORBIT_POINTS[0].y,
          visible: true,
        });

        frameId = requestAnimationFrame(animate);
        return;
      }

      const orbitElapsed = elapsed - ORBIT_START_HOLD_MS;
      const progress =
        (orbitElapsed / ORBIT_DURATION_MS) * (ORBIT_POINTS.length - 1);
      const index = Math.floor(progress);
      const nextIndex = Math.min(index + 1, ORBIT_POINTS.length - 1);
      const pointProgress = progress - index;
      const current = ORBIT_POINTS[index];
      const next = ORBIT_POINTS[nextIndex];
      const orbitX = current.x + (next.x - current.x) * pointProgress;
      const orbitY = current.y + (next.y - current.y) * pointProgress;

      setGlow({
        x: orbitX,
        y: orbitY,
        visible: true,
      });

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      mounted = false;
      cancelAnimationFrame(frameId);
    };
  }, [orbit]);

  const handlePointerTrack = (event: PointerEvent<HTMLSpanElement>) => {
    if (orbit) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEWBOX_WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * VIEWBOX_HEIGHT;

    setGlow({
      x: Math.max(-32, Math.min(VIEWBOX_WIDTH + 32, x)),
      y: Math.max(-40, Math.min(VIEWBOX_HEIGHT + 36, y)),
      visible: true,
    });
  };

  const handlePointerLeave = () => {
    if (orbit) {
      return;
    }

    setGlow((current) => ({
      ...current,
      visible: false,
    }));
  };

  const sizeClass =
    size === 'md'
      ? 'brand-mark-md'
      : size === 'loader'
        ? 'brand-mark-loader'
        : size === 'loader-compact'
          ? 'brand-mark-loader-compact'
          : 'brand-mark-sm';

  return (
    <span
      className={['brand-mark-wrap', sizeClass, className].filter(Boolean).join(' ')}
      aria-hidden="true"
    >
      {!orbit && (
        <span
          className="brand-mark-sensor"
          onPointerEnter={handlePointerTrack}
          onPointerMove={handlePointerTrack}
          onPointerLeave={handlePointerLeave}
        />
      )}

      <span className="brand-mark">
        <img
          src="/brand/abcd-tooth-crop-tight.png"
          alt=""
          className="brand-mark-image"
          draggable={false}
        />
       <svg
           viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
           className="brand-mark-reflection"
       >
  <defs>
    <filter
        id={featherBlurId}
        x="-30%"
        y="-30%"
        width="160%"
        height="160%"
    >
      <feGaussianBlur stdDeviation="4" />
    </filter>

    <mask
        id={maskId}
        maskUnits="userSpaceOnUse"
        x="-20"
        y="-20"
        width={VIEWBOX_WIDTH + 40}
        height={VIEWBOX_HEIGHT + 40}
    >
      <rect
          x="-20"
          y="-20"
          width={VIEWBOX_WIDTH + 40}
          height={VIEWBOX_HEIGHT + 40}
          fill="black"
      />

      <path
          d={TOOTH_MASK_PATH}
          fill="white"
      />

      <path
          d={TOOTH_MASK_PATH}
          fill="none"
          stroke="black"
          strokeWidth="10"
          opacity="0.9"
          filter={`url(#${featherBlurId})`}
      />
    </mask>

    <filter
        id={softBlurId}
        x="-80%"
        y="-80%"
        width="260%"
        height="260%"
    >
      <feGaussianBlur stdDeviation="10" />
    </filter>

    <filter
        id={ambientBlurId}
        x="-120%"
        y="-120%"
        width="340%"
        height="340%"
    >
      <feGaussianBlur stdDeviation="22" />
    </filter>
  </defs>

  <g
      mask={`url(#${maskId})`}
      className="brand-mark-reflection-group"
      style={{ opacity: glow.visible ? 1 : 0 }}
  >
    <ellipse
        cx={glow.x}
        cy={glow.y}
        rx="32"
        ry="22"
        fill="#fff8dd"
        opacity="0.78"
        filter={`url(#${softBlurId})`}
    />

    <ellipse
        cx={glow.x + 1}
        cy={glow.y + 2}
        rx="64"
        ry="46"
        fill="#ffeec2"
        opacity="0.34"
        filter={`url(#${softBlurId})`}
    />

    <ellipse
        cx={glow.x}
        cy={glow.y}
        rx="96"
        ry="70"
        fill="#e9bfff"
        opacity="0.22"
        filter={`url(#${ambientBlurId})`}
    />
  </g>
</svg>
      </span>
    </span>
  );
}
