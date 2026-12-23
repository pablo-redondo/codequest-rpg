const PATHS = {
  arrow: 'M4 12h15M13 6l6 6-6 6',
  back: 'M20 12H5M11 6l-6 6 6 6',
  book: 'M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14c-3.500 0-6.500.5-8.500 2zM12 6.500v14',
  reset: 'M4.500 5v5h5M5 10a8 8 0 11-.8 5',
  share: 'M12 15V3.500M7.500 8L12 3.500 16.500 8M5 12.500V20h14v-7.500',
  check: 'M4.500 12.500l5 5 10-11',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-3.500 10.900c.6.500 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0012 3z',
  duel: 'M4 4l11 11M20 4L9 15M13 17l4-4M7 13l4 4M5 19l3-3M19 19l-3-3',
  close: 'M6 6l12 12M18 6L6 18',
  lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3',
  soundOn: 'M4 9.500v5h3.500l5 4v-13l-5 4zM16 9a4.200 4.200 0 010 6M18.500 6.500a8 8 0 010 11',
  soundOff: 'M4 9.500v5h3.500l5 4v-13l-5 4zM16.500 9.500l5 5M21.500 9.500l-5 5',
  'vision-logica': 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.200a2.800 2.800 0 100 5.600 2.800 2.800 0 000-5.600z',
  'bucle-temporal': 'M6 3.500h12M6 20.500h12M7.500 3.500c0 5 9 6 9 8.500s-9 3.500-9 8.500M16.500 3.500c0 5-9 6-9 8.500s9 3.500 9 8.500',
  'mano-recolector': 'M7 12.500V6.500a1.500 1.500 0 013 0V11M10 11V4.500a1.500 1.500 0 013 0V11M13 11V5.500a1.500 1.500 0 013 0V13M16 9.500a1.500 1.500 0 013 0V14c0 4-2.500 6.500-6 6.500-3 0-4.500-1.500-6-4l-2.500-4a1.500 1.500 0 012.500-1.500L7 12.500',
  'eco-recursivo': 'M3.500 3.500h17v17h-17zM7.500 7.500h9v9h-9zM11 11h2v2h-2z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
