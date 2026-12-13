/* Custom: the animated background. The sky colour comes from the weather theme (CSS variables);
   this draws the clouds, rain, snow, sun and skyline. Every motion uses steps() for the pixel feel. */
import type { CSSProperties } from 'react';
import type { WeatherKey } from '../../../theme/weather';
import { PixelIcon } from '../../atoms/PixelIcon';
import styles from './WeatherScene.module.css';

const CITY_PATH =
  'M0 140V96H60V70H100V96H130V50H180V96H220V80H256V40H272V20H282V40H298V96H344V64H404V96H444V74H494V96H550V46H594V96H634V84H694V58H724V96H770V70H820V96H860V36H880V14H888V36H908V96H958V60H1014V96H1054V78H1100V96H1140V52H1190V96H1230V88H1274V66H1330V96H1380V44H1440V140Z';
const CLOUD_PATH = 'M6 0h4v1H6zM4 1h8v1H4zM3 2h10v1H3zM1 3h14v1H1zM0 4h16v3H0zM1 7h14v1H1z';
const SUN_RAYS =
  'M9 0h2v2H9zM9 18h2v2H9zM0 9h2v2H0zM18 9h2v2H18zM3 3h2v2H3zM15 3h2v2H15zM3 15h2v2H3zM15 15h2v2H15z';
const SUN_BODY =
  'M8 4h4v1H8zM6 5h8v1H6zM5 6h10v2H5zM4 8h12v4H4zM5 12h10v2H5zM6 14h8v1H6zM8 15h4v1H8z';

export interface WeatherSceneProps {
  weatherKey: WeatherKey;
}

/** Deterministic values so the scene looks the same on every render. */
const DROPS = Array.from({ length: 40 }, (_, i) => ({
  left: `${(i * 29) % 100}%`,
  height: `${12 + (i % 3) * 8}px`,
  duration: `${(0.7 + ((i * 7) % 6) / 10).toFixed(1)}s`,
  delay: `${(-(i % 9) / 5).toFixed(1)}s`,
}));

const FLAKES = Array.from({ length: 30 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: `${4 + (i % 3) * 2}px`,
  duration: `${(4 + ((i * 5) % 6)).toFixed(1)}s`,
  delay: `${(-(i % 7) / 2).toFixed(1)}s`,
}));

const EMBERS = Array.from({ length: 40 }, (_, i) => ({
  left: `${(i * 41) % 100}%`,
  size: 8 + (i % 3) * 2,
  color: i % 4 === 0 ? '#FFE27A' : '#FFB347',
  duration: `${4 + ((i * 5) % 6)}s`,
  delay: `${(-(i % 10) * 0.7).toFixed(1)}s`,
}));

/* Flames sit in the empty gutters beside the game column, alternating left and right. */
const HEAT_FLAMES = Array.from({ length: 12 }, (_, i) => {
  const edge = `${Math.floor(i / 2) * 2}%`;
  return {
    position: i % 2 === 0 ? { left: edge } : { right: edge },
    size: 40 + (i % 3) * 12,
    bottom: `${(i * 23) % 40}px`,
    duration: `${(0.6 + (i % 4) * 0.2).toFixed(1)}s`,
  };
});

const CLOUDS = [0, 1, 2, 3].map((i) => ({
  top: `${40 + i * 62}px`,
  width: `${180 + (i % 2) * 90}px`,
  duration: `${60 + i * 15}s`,
  delay: `${-i * 12}s`,
}));

export function WeatherScene({ weatherKey }: WeatherSceneProps) {
  const rainy = weatherKey === 'rain';
  const snowy = weatherKey === 'snow';
  const sunny = weatherKey === 'sunny';
  const heat = weatherKey === 'heat';
  const cloudCount = sunny ? 2 : weatherKey === 'snow' || heat ? 0 : 4;

  return (
    <div className={styles.scene} aria-hidden="true">
      {sunny && (
        <svg viewBox="0 0 20 20" width="220" height="220" className={styles.sun}>
          <path d={SUN_RAYS} fill="#FFC23D" className={styles.blink} />
          <path d={SUN_BODY} fill="#FFD23F" />
        </svg>
      )}
      {heat && (
        <svg viewBox="0 0 20 20" width="180" height="180" className={styles.heatSun}>
          <path d={SUN_RAYS} fill="#E8430F" />
          <path d={SUN_BODY} fill="#FF7A1F" />
        </svg>
      )}
      {CLOUDS.slice(0, cloudCount).map((cloud, index) => (
        <div
          key={index}
          className={styles.cloud}
          style={{ top: cloud.top, animationDuration: cloud.duration, animationDelay: cloud.delay }}
        >
          <svg viewBox="0 0 16 8" width={cloud.width}>
            <path
              d={CLOUD_PATH}
              fill={rainy ? '#7D90C6' : '#FFFFFF'}
              opacity={rainy ? 0.5 : 0.85}
            />
          </svg>
        </div>
      ))}
      {rainy &&
        DROPS.map((drop, index) => (
          <div
            key={index}
            className={styles.drop}
            style={{
              left: drop.left,
              height: drop.height,
              animationDuration: drop.duration,
              animationDelay: drop.delay,
            }}
          />
        ))}
      {snowy &&
        FLAKES.map((flake, index) => (
          <div
            key={index}
            className={styles.flake}
            style={{
              left: flake.left,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          >
            <div style={{ width: flake.size, height: flake.size }} className={styles.flakeDot} />
          </div>
        ))}
      {heat &&
        EMBERS.map((ember, index) => (
          <div
            key={index}
            className={styles.ember}
            style={{
              left: ember.left,
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              background: ember.color,
              animationDuration: ember.duration,
              animationDelay: ember.delay,
            }}
          />
        ))}
      <svg
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className={styles.city}
        style={{ fill: 'var(--city)' } as CSSProperties}
      >
        <path d={CITY_PATH} />
      </svg>
      {heat &&
        HEAT_FLAMES.map((flame, index) => (
          <div
            key={index}
            className={styles.heatFlame}
            style={{ ...flame.position, bottom: flame.bottom, animationDuration: flame.duration }}
          >
            <PixelIcon name="flame" size={flame.size} />
          </div>
        ))}
    </div>
  );
}
