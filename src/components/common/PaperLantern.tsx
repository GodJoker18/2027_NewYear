import React from 'react';
import { motion } from 'framer-motion';

interface PaperLanternProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  opened?: boolean;
  onClick?: () => void;
  label?: string;
  className?: string;
  delay?: number;
  glowing?: boolean;
}

const SIZE_MAP = {
  sm: { w: 62, h: 80 },
  md: { w: 88, h: 114 },
  lg: { w: 120, h: 154 },
  xl: { w: 154, h: 196 },
};

export const PaperLantern: React.FC<PaperLanternProps> = ({
  size = 'lg',
  opened = false,
  onClick,
  label,
  className = '',
  delay = 0,
  glowing = true,
}) => {
  const { w, h } = SIZE_MAP[size];
  const uid = React.useId().replace(/:/g, '');

  const Wrapper = onClick ? motion.button : motion.div;

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={label}
      whileHover={onClick ? { scale: 1.06, y: -4 } : undefined}
      whileTap={onClick ? { scale: 0.96 } : undefined}
      animate={{
        y: [0, -10, 0],
        rotate: [-1.4, 1.4, -1.4],
      }}
      transition={{
        y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay },
        rotate: { duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay: delay * 0.6 },
      }}
      className={`group relative flex flex-col items-center justify-center focus:outline-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Ambient radiant halo */}
      {glowing && (
        <motion.div
          animate={{ opacity: opened ? [0.7, 1, 0.7] : [0.42, 0.68, 0.42], scale: opened ? 1.35 : [0.95, 1.08, 0.95] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay }}
          style={{ width: w * 1.9, height: h * 1.5 }}
          className="pointer-events-none absolute rounded-full bg-[radial-gradient(circle,rgba(255,204,102,0.42)_0%,rgba(245,158,34,0.16)_42%,transparent_72%)] blur-md"
        />
      )}

      <svg
        width={w}
        height={h}
        viewBox="0 0 120 156"
        fill="none"
        className="relative z-10 drop-shadow-[0_12px_28px_rgba(245,166,35,0.35)]"
      >
        <defs>
          <radialGradient id={`body-${uid}`} cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="#fff9df" />
            <stop offset="35%" stopColor="#ffd77a" />
            <stop offset="72%" stopColor="#ee962a" />
            <stop offset="100%" stopColor="#b8531b" />
          </radialGradient>
          <radialGradient id={`flame-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#ffe28c" />
            <stop offset="100%" stopColor="rgba(255,168,38,0)" />
          </radialGradient>
          <linearGradient id={`rib-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8c3b12" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#c4621d" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#5c2108" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* Top hanging cap */}
        <path d="M40 16 C48 11, 72 11, 80 16 L84 22 L36 22 Z" fill="#5c2710" opacity="0.88" />
        <ellipse cx="60" cy="14" rx="18" ry="3.5" fill="#8f451c" opacity="0.7" />

        {/* Sky lantern paper body */}
        <path
          d="M36 22 C16 40, 14 78, 28 112 C33 122, 37 128, 41 131 L79 131 C83 128, 87 122, 92 112 C106 78, 104 40, 84 22 Z"
          fill={`url(#body-${uid})`}
          opacity={opened ? 0.96 : 0.92}
        />

        {/* Delicate vertical bamboo ribs */}
        <path d="M60 20 L60 131" stroke={`url(#rib-${uid})`} strokeWidth="1.2" />
        <path d="M46 21 C34 55, 34 94, 48 131" stroke={`url(#rib-${uid})`} strokeWidth="1" fill="none" />
        <path d="M74 21 C86 55, 86 94, 72 131" stroke={`url(#rib-${uid})`} strokeWidth="1" fill="none" />

        {/* Subtle horizontal fold rings */}
        <path d="M22 56 Q60 66 98 56" stroke="#b9581a" strokeOpacity="0.2" strokeWidth="1" fill="none" />
        <path d="M23 92 Q60 101 97 92" stroke="#9e4312" strokeOpacity="0.22" strokeWidth="1" fill="none" />

        {/* Inner candle flame glow */}
        <circle cx="60" cy="108" r="22" fill={`url(#flame-${uid})`} opacity="0.85" />
        <path d="M60 95 C65 103, 66 112, 60 116 C54 112, 55 103, 60 95 Z" fill="#fffdf4" opacity="0.92" />

        {/* Bottom rim */}
        <ellipse cx="60" cy="131" rx="20" ry="4.8" fill="#5e230c" />
        <ellipse cx="60" cy="131" rx="14" ry="2.8" fill="#ffdf91" opacity="0.7" />

        {/* Tiny floating embers underneath */}
        <circle cx="52" cy="142" r="1.4" fill="#ffd275" opacity="0.75" />
        <circle cx="66" cy="147" r="1.1" fill="#ffe8aa" opacity="0.6" />
      </svg>

      {label && (
        <span className="relative z-10 mt-2 text-xs font-medium tracking-[0.16em] uppercase text-gold-200/85 transition-colors group-hover:text-gold-100">
          {label}
        </span>
      )}
    </Wrapper>
  );
};
