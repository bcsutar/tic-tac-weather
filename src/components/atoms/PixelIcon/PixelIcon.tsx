/* Custom: small pixel icons as SVG paths, copied from the design prototype. */
export type PixelIconName =
  | 'play'
  | 'trophy'
  | 'grid'
  | 'soundOn'
  | 'soundOff'
  | 'sun'
  | 'cloud'
  | 'rain'
  | 'snow'
  | 'flame'
  | 'people'
  | 'globe'
  | 'chip'
  | 'menu';

interface IconShape {
  viewBox: string;
  d: string;
}

const ICONS: Record<PixelIconName, IconShape> = {
  menu: { viewBox: '0 0 10 10', d: 'M0 1h10v1H0zM0 4.5h10v1H0zM0 8h10v1H0z' },
  people: {
    viewBox: '0 0 12 12',
    d: 'M2 1h3v3H2zM1 5h5v5H1zM8 2h3v3H8zM7 6h5v4H7z',
  },
  globe: {
    viewBox: '0 0 12 12',
    d: 'M4 0h4v1H4zM2 1h2v1H2zM8 1h2v1H8zM1 2h1v2H1zM10 2h1v2H10zM0 4h1v4H0zM11 4h1v4H11zM1 8h1v2H1zM10 8h1v2H10zM2 10h2v1H2zM8 10h2v1H8zM4 11h4v1H4zM5 1h2v10H5zM1 5h10v2H1z',
  },
  chip: {
    viewBox: '0 0 12 12',
    d: 'M3 3h6v1H3zM3 8h6v1H3zM3 4h1v4H3zM8 4h1v4H8zM5 5h2v2H5zM4 0h1v3H4zM7 0h1v3H7zM4 9h1v3H4zM7 9h1v3H7zM0 4h3v1H0zM0 7h3v1H0zM9 4h3v1H9zM9 7h3v1H9z',
  },
  play: { viewBox: '0 0 6 8', d: 'M0 0h2v8H0zM2 1h2v6H2zM4 2h1v4H4zM5 3h1v2H5z' },
  trophy: {
    viewBox: '0 0 10 10',
    d: 'M1 0h8v1H1zM0 1h2v1H0zM8 1h2v1H8zM0 2h1v2H0zM9 2h1v2H9zM2 1h6v4H2zM1 4h1v1H1zM8 4h1v1H8zM3 5h4v1H3zM4 6h2v2H4zM2 8h6v2H2z',
  },
  grid: { viewBox: '0 0 10 10', d: 'M0 0h4v4H0zM6 0h4v4H6zM0 6h4v4H0zM6 6h4v4H6z' },
  soundOn: {
    viewBox: '0 0 10 10',
    d: 'M0 3h2v4H0zM2 2h1v6H2zM3 1h1v8H3zM4 0h1v10H4zM6 3h1v4H6zM8 1h1v8H8z',
  },
  soundOff: {
    viewBox: '0 0 10 10',
    d: 'M0 3h2v4H0zM2 2h1v6H2zM3 1h1v8H3zM4 0h1v10H4zM6 3h1v1H6zM9 3h1v1H9zM7 4h2v2H7zM6 6h1v1H6zM9 6h1v1H9z',
  },
  sun: {
    viewBox: '0 0 10 10',
    d: 'M3 2h4v1H3zM2 3h6v4H2zM3 7h4v1H3zM4 0h2v1H4zM4 9h2v1H4zM0 4h1v2H0zM9 4h1v2H9zM1 1h1v1H1zM8 1h1v1H8zM1 8h1v1H1zM8 8h1v1H8z',
  },
  cloud: {
    viewBox: '0 0 10 10',
    d: 'M4 2h3v1H4zM3 3h5v1H3zM1 4h8v1H1zM0 5h10v3H0zM1 8h8v1H1z',
  },
  rain: {
    viewBox: '0 0 10 10',
    d: 'M4 1h3v1H4zM3 2h5v1H3zM1 3h8v1H1zM0 4h10v2H0zM1 6h8v1H1zM2 8h1v2H2zM5 8h1v2H5zM8 8h1v2H8z',
  },
  snow: {
    viewBox: '0 0 10 10',
    d: 'M4 0h2v10H4zM0 4h10v2H0zM1 1h2v2H1zM7 1h2v2H7zM1 7h2v2H1zM7 7h2v2H7z',
  },
  flame: {
    viewBox: '0 0 10 10',
    d: 'M4 0h1v1H4zM4 1h2v1H4zM3 2h3v1H3zM3 3h4v1H3zM2 4h6v2H2zM1 6h8v3H1zM2 9h6v1H2z',
  },
};

export interface PixelIconProps {
  name: PixelIconName;
  size?: number;
}

export function PixelIcon({ name, size = 20 }: PixelIconProps) {
  const icon = ICONS[name];
  return (
    <svg
      viewBox={icon.viewBox}
      width={size}
      height={size}
      aria-hidden="true"
      shapeRendering="crispEdges"
      fill="currentColor"
    >
      <path d={icon.d} />
    </svg>
  );
}
