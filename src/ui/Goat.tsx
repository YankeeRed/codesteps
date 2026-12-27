/** Bit, the guide. */
export function Goat({ mood = 'happy', size = 96 }: { mood?: 'happy' | 'sad' | 'cheer'; size?: number }) {
  return (
    <svg className={`goat ${mood}`} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <path d="M44 34C38 22 28 14 15 14c3 12 9 24 22 32z" fill="#b98a5a" />
      <path d="M76 34c6-12 16-20 29-20-3 12-9 24-22 32z" fill="#9c7046" />
      <path d="M33 48C20 44 10 47 4 55c8 7 19 8 30 4z" fill="#e6ecea" />
      <path d="M87 48c13-4 23-1 29 7-8 7-19 8-30 4z" fill="#c9d5d3" />
      <path d="M29 100c4-10 14-14 31-14s27 4 31 14l-31 18z" fill="#ff7a3d" />
      <path d="M60 86c17 0 27 4 31 14l-31 18z" fill="#e55f22" />
      <path d="M60 26c20 0 31 12 29 30-1 13-8 20-11 29-3 8-10 12-18 12s-15-4-18-12c-3-9-10-16-11-29-2-18 9-30 29-30z" fill="#fff" />
      <path d="M60 26c20 0 31 12 29 30-1 13-8 20-11 29-3 8-10 12-18 12 9-14 14-46 0-71z" fill="#e6ecea" />
      <path d="M50 28c2-8 7-12 12-13-1 4 0 6 2 7 3-2 6-2 9-1-4 3-5 8-6 12-6 3-13 2-17-5z" fill="#fff" />
      <path d="M52 95c1 8 4 13 9 16 4-4 6-9 7-16z" fill="#fff" />
      {mood === 'cheer' ? (
        <g fill="none" stroke="#17302f" strokeWidth="4" strokeLinecap="round"><path d="M40 58c2-5 9-5 11 0M69 58c2-5 9-5 11 0" /></g>
      ) : (
        <g fill="#17302f"><ellipse cx="46" cy="57" rx="5" ry="6.5" /><ellipse cx="74" cy="57" rx="5" ry="6.5" /><circle cx="48" cy="54.500" r="1.800" fill="#fff" /><circle cx="76" cy="54.500" r="1.800" fill="#fff" /></g>
      )}
      {mood === 'sad' && <path d="M38 47l11-4M82 47l-11-4" stroke="#17302f" strokeWidth="3" strokeLinecap="round" />}
      <path d="M53 76c3-3 11-3 14 0-1 4-4 6-7 6s-6-2-7-6z" fill="#f2a48f" />
      <path d={mood === 'sad' ? 'M53 91c4-4 10-4 14 0' : 'M52 86c4 6 12 6 16 0'} fill={mood === 'cheer' ? '#a83a35' : 'none'} stroke="#17302f" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
