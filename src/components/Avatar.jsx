import { useState } from 'react';

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-28 w-28 text-3xl',
};

const COLORS = ['bg-sky-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-indigo-500'];

function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?'
  );
}

/** User avatar with an initials fallback when the photo is missing or fails to load. */
export default function Avatar({ src, name = '', size = 'md', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = src && failedSrc !== src;
  const color = COLORS[(name.charCodeAt(0) || 0) % COLORS.length];
  const base = `${SIZES[size]} shrink-0 rounded-full ring-2 ring-white ${className}`;

  if (showImage) {
    return <img src={src} alt={name} className={`${base} bg-slate-200 object-cover`} onError={() => setFailedSrc(src)} />;
  }

  return (
    <span className={`${base} ${color} inline-flex items-center justify-center font-semibold text-white`} aria-label={name}>
      {initials(name)}
    </span>
  );
}
