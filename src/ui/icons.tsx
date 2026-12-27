const paths = {
  heart: 'M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z',
  flame: 'M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 0-4 0-7 2-10z',
  bolt: 'M13 2 4 14h6l-1 8 9-12h-6z',
  check: 'M9.500 18.500 3 12l2.500-2.500 4 4L18.500 4.500 21 7z',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm3 0h4V7a2 2 0 0 0-4 0z',
  trail: 'M3 20 10 6l4 7 2-3 5 10z',
  code: 'M9 5 2 12l7 7 2-2-5-5 5-5zm6 0-2 2 5 5-5 5 2 2 7-7z',
  person: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-9 10c0-5 4-8 9-8s9 3 9 8z',
  close: 'm5 3 7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z',
  flag: 'M5 2h2v2h12l-3 4.500L19 13H7v9H5z',
  repeat: 'M7 7h9V4l5 4.500L16 13v-3H7v3H4v-3a3 3 0 0 1 3-3zm10 10H8v3l-5-4.500L8 11v3h9v-3h3v3a3 3 0 0 1-3 3z',
  play: 'M6 3v18l15-9z',
};
export type IconName = keyof typeof paths;
export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={paths[name]} /></svg>
);
