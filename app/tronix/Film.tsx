import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Play,
  ChevronLeft,
  ChevronRight,
  Wifi,
} from 'lucide-react';
import { Dashboard, useBench } from './Lab';
import { leaders, sensors } from './data';

const chapters = [
  'Emergence',
  'Product',
  'Architecture',
  'Assembly',
  'Interface',
  'Circuit',
  'Sensors',
  'Diagnostics',
  'Dashboard',
  'Testing',
  'Network',
];
const stops = [0, 1, 3, 5, 5.8, 6.6, 7.55, 8.8, 10, 12, 13.7];
const starts = [
  0, 0.65, 1.8, 4.5, 5.55, 6.24, 7.25, 8.25, 9.6, 10.8, 12.75, 15,
];
const titles = [
  '',
  'Electronics. Made tangible.',
  'Engineered from within.',
  'One board. Multiple possibilities.',
  'The controller interface.',
  'Every connection tells a story.',
  'See what your sensors see.',
  'From signals to answers.',
  'Your lab. In your pocket.',
  'One touch. Complete diagnostics.',
  'One platform. Endless experimentation.',
];
const copy = [
  '',
  'Test sensors. Verify hardware. Understand every connection.',
  '',
  'A unified platform for testing sensors, electronic modules and embedded systems.',
  'J7 / Arduino Mega 2560 · External controller',
  'D42 · J15 echo to J7.13 · Back copper projected',
  '',
  'Identify faults, verify components and understand hardware behaviour.',
  'Monitor readings and control hardware tests through a wireless interface.',
  '',
  'From your first sensor to your next embedded innovation.',
];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export function demo(t: number) {
  const index =
    t < 7.85
      ? 7
      : [6, 2, 4, 8][Math.min(3, Math.max(0, Math.floor((t - 7.85) * 10)))];
  const value =
    index === 7
      ? Math.max(8, 24.6 + (7.55 - t) * 55)
      : index === 8
        ? (t - 8.15) * 1800
        : index === 2
          ? 1
          : index === 6
            ? 28
            : 45;
  return { index, value };
}
export default function Film({ open }: { open: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [t, set] = useState(0);
  const bench = useBench();
  const stage = starts.slice(1).filter((x) => x <= t).length;
  const chapter = Math.min(10, stage);
  const { index, value } = demo(t);
  const auto = useRef(false);
  useEffect(() => {
    const measure = () => {
      const el = track.current!,
        r = el.getBoundingClientRect();
      set(15 * clamp(-r.top / (r.height - el.firstElementChild!.clientHeight)));
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, []);
  useEffect(() => {
    if (chapter !== 9) {
      auto.current = false;
      return;
    }
    if (!auto.current) {
      auto.current = true;
      if (!bench.task) bench.start(true);
    }
  }, [chapter, bench]);
  const phone = chapter === 8 || chapter === 9;
  const diag =
    t < 8.58 ? 'BUSY' : t < 8.97 ? 'FAIL' : t < 9.19 ? 'BUSY' : 'PASS';
  const fade = Math.min(
    clamp((t - starts[chapter]) / 0.22),
    clamp((starts[chapter + 1] - t) / 0.22),
  );
  return (
    <div className="cx-track" id="overview" ref={track}>
      <div
        className="cx-stage"
        data-stage={chapter}
        data-t={t}
        data-phone={bench.index}
        data-led={
          phone ? bench.rows[bench.index].status : chapter === 7 ? diag : ''
        }
      >
        <div className="tx-window" data-scene="0">
          {leaders.map(([id, name]) => (
            <div hidden className="cx-pin" key={id} data-leader={id}>
              <span>{name}</span>
              <i />
            </div>
          ))}
        </div>
        {t < 0.85 && (
          <div
            className="cx-hero"
            style={{
              opacity: 1 - clamp((t - 0.04) / 0.78),
              transform: 'translateY(' + -14 * t + 'vh)',
            }}
          >
            <small>A product by Aarvath</small>
            <h1>TroniX</h1>
            <h2>Every circuit. A new possibility.</h2>
            <p>
              An intelligent electronics testing platform built for
              experimentation and discovery.
            </p>
            <div className="cx-tabs">
              <a className="cx-primary" href="#stage-1">
                Explore TroniX <ArrowDown size={17} />
              </a>
              <a className="cx-secondary" href="#stage-6">
                <Play size={14} /> See How It Works
              </a>
            </div>
          </div>
        )}
        {t < 0.56 && (
          <button
            className="cx-orbit"
            onClick={open}
            style={{ opacity: 1 - clamp(t / 0.56) }}
          >
            <Box size={17} />
            Explore in 3D <ArrowUpRight size={14} />
          </button>
        )}
        {chapter > 0 && (
          <div className="cx-heading" style={{ opacity: fade }}>
            <small>
              {
                [
                  '',
                  'Rev A / Sensor platform',
                  'Rev A / Approximate component bodies',
                  'TroniX / Assembly',
                  'Mega interface',
                  'Signal path / Simulation',
                  'External sensors / Simulation',
                  'Hardware diagnostics / Simulation',
                  'Wireless interface / Simulation',
                  'Test sequence / Simulation',
                  'External modules / Concept',
                ][chapter]
              }
            </small>
            <h2>{titles[chapter]}</h2>
            <p>{copy[chapter]}</p>
          </div>
        )}
        {chapter === 6 && (
          <div className="tx-caption" style={{ opacity: fade }}>
            <small>
              {sensors[index][1]} /{' '}
              {index === 7
                ? t < 7.42
                  ? 'Trigger signal'
                  : t < 7.51
                    ? 'Echo received'
                    : 'Distance calculated'
                : sensors[index][3]}
            </small>
            {index === 2
              ? 'Motion detected'
              : value.toFixed(1) + ' ' + sensors[index][4]}
          </div>
        )}
        {chapter === 7 && (
          <div className="tx-caption" style={{ opacity: fade }}>
            <small>
              Ultrasonic sensor /{' '}
              {t < 8.4
                ? 'Input signal'
                : t < 8.5
                  ? 'Reading acquired'
                  : diag === 'BUSY'
                    ? 'Validation'
                    : 'Test result'}
            </small>
            {diag === 'FAIL'
              ? 'No echo received'
              : t >= 8.97
                ? 'Reconnected · 24.6 cm'
                : 'Waiting for echo'}{' '}
            · <b data-result={diag}>{diag}</b>
          </div>
        )}
        {phone && (
          <div
            className="tx-handset"
            style={{
              opacity: Math.min(clamp((t - 9.6) * 4), clamp((12.75 - t) * 4)),
              transform:
                'perspective(1000px) rotateY(' +
                -45 * clamp((10 - t) * 2.5) +
                'deg)',
            }}
          >
            <Wifi aria-hidden="true" />
            <Dashboard phone bench={bench} />
          </div>
        )}
        <div className="cx-rail">
          <a href="#stage-1">
            <ArrowDown size={16} /> Scroll to explore
          </a>
          <div>
            {stops.map((s, i) => (
              <a
                key={s}
                aria-label={chapters[i]}
                aria-current={chapter === i ? 'step' : undefined}
                href={'#stage-' + i}
              />
            ))}
          </div>
          <span>
            <b>{String(chapter + 1).padStart(2, '0')}</b> / 11{' '}
            {chapters[chapter]}
          </span>
          {[-1, 1].map((n) => (
            <button
              key={n}
              aria-label={n < 0 ? 'Previous chapter' : 'Next chapter'}
              onClick={() =>
                (location.hash = 'stage-' + ((chapter + n + 11) % 11))
              }
            >
              {n < 0 ? <ChevronLeft /> : <ChevronRight />}
            </button>
          ))}
        </div>
      </div>
      {stops.map((s, i) => (
        <span
          key={s}
          id={'stage-' + i}
          style={{ position: 'absolute', top: s * 100 + 'svh' }}
        />
      ))}
    </div>
  );
}
