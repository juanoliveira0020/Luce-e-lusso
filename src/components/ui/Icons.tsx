const PATHS = {
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14ZM16.2 16.2 21 21',
  heart: 'M12 20s-8-4.9-8-10.6C4 6.7 6 5 8.3 5c1.6 0 3 .9 3.7 2.3C12.7 5.900 14.100 5 15.700 5C18 5 20 6.700 20 9.400C20 15.100 12 20 12 20Z',
  bag: 'M5 8h14l-1 12H6L5 8ZM9 10V7a3 3 0 0 1 6 0v3',
  theme: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18ZM12 3v18M12 7.500l6.500-2M12 12h9M12 16.500l6.500 2',
  menu: 'M3 8h18M3 16h18',
  close: 'M5 5l14 14M19 5 5 19',
  arrow: 'M4 12h16M14 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  cube: 'M12 3l8 4.500v9L12 21l-8-4.500v-9L12 3ZM4 7.500l8 4.500l8-4.500M12 12v9',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4V8ZM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 0 0 0-7Z',
  rotate: 'M20 11a8 8 0 1 0-2.300 6.300M20 5v6h-6',
  expand: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  user: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8ZM4 20c1-4 4-6 8-6s7 2 8 6',
  check: 'M5 12.500l4.500 4.500L19 7',
  filter: 'M4 7h16M7 12h10M10 17h4',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
