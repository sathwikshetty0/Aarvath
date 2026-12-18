'use client';

import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import s from './page.module.css';
import { directions, labels } from './parts';

const stops = [
  ['home', 0],
  ['housing', 15],
  ['technology', 42],
  ['sound', 53],
  ['processor', 66],
  ['touch', 78],
  ['final', 98],
] as const;

export default function Experience() {
  const root = useRef<HTMLDivElement>(null);
  const [direction, select] = useState('Front');
  const [mode, setMode] = useState('loading');
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let cancel = () => {};
    function start() {
      cancel();
      let disposed = false;
      let release = () => {};
      cancel = () => {
        disposed = true;
        release();
      };
      if (motion.matches) return setMode('static');
      setMode('loading');
      import('./studio')
        .then(({ mount }) => {
          if (disposed) return;
          release = mount(
            root.current!,
            setLoaded,
            () => setMode('live'),
            () => {
              if (!disposed) {
                cancel();
                setMode('static');
              }
            },
          );
        })
        .catch(() => {
          if (!disposed) setMode('static');
        });
    }
    start();
    motion.addEventListener('change', start);
    return () => {
      cancel();
      motion.removeEventListener('change', start);
    };
  }, []);

  return (
    <div
      ref={root}
      data-mode={mode}
      data-direction={direction}
      className={s.track}
    >
      {mode !== 'static' &&
        stops.map(([id, t]) => (
          <div
            key={id}
            id={id}
            className={s.stop}
            style={{ top: t * 10 + 'svh' }}
          />
        ))}
      <div className={s.stage}>
        <nav>
          <a href="/" className={s.brand} aria-label="Aarvath home">
            <Image
              src="/shield-logo.png"
              alt=""
              width={36}
              height={40}
              priority
            />
            Aarvath
          </a>
          <a href="#technology">Technology</a>
          <a href="#overview">Overview</a>
          <a href="#contact">Contact <ArrowUpRight size="1em" aria-hidden="true" /></a>
        </nav>
        <canvas aria-label="Interactive AeroWave helmet assembly" />
        {mode === 'loading' && (
          <div role="status" className={s.loader}>
            Loading model · {loaded}%
          </div>
        )}
        <div className={s.grid} />
        <div className={s.shadow} />
        <div
          className={s.panel}
          data-panel="0"
          id={mode === 'static' ? 'home' : undefined}
        >
          <Image
            className={s.watermark}
            src="/shield-logo.png"
            alt=""
            width={640}
            height={640}
          />
          <small>01 / Smart motorcycle helmet</small>
          <h1>AeroWave</h1>
          <h3>Feel What You Cannot Hear.</h3>
          <p>AI-powered directional awareness for riders.</p>
          <a className={s.cta} href="#technology">
            Explore Technology <span>↓</span>
          </a>
        </div>
        <div className={s.panel} data-panel="1">
          <small>02 / Rear assembly</small>
          <h2>Electronics housing</h2>
        </div>
        <div
          className={s.panel}
          data-panel="2"
          id={mode === 'static' ? 'technology' : undefined}
        >
          <small>03 / Exploded view</small>
          <h2>Component anatomy</h2>
          {mode === 'static' && <p>{labels.map((l) => l[1]).join(' · ')}</p>}
        </div>
        <svg className={s.lines} aria-hidden="true">
          {labels.map(([name]) => (
            <g key={name}>
              <path />
              <circle r="3" />
            </g>
          ))}
        </svg>
        <div className={s.legend}>
          {labels.map(([name, title]) => (
            <button key={name} data-part={name}>
              {title}
            </button>
          ))}
        </div>
        <div className={s.panel} data-panel="3">
          <small>04 / 360° acoustic sensing</small>
          <h2>Awareness from every direction.</h2>
          <p>
            AeroWave listens for horns, emergency sirens and other road sounds.
            Select a source to trace its path from microphone to vibration.
          </p>
          <div className={s.controls} aria-label="Sound source" role="group">
            {directions.map((d) => (
              <button
                key={d}
                aria-pressed={direction === d}
                onClick={() => select(d)}
              >
                {d}
              </button>
            ))}
          </div>
          <div className={s.note}>
            Conceptual simulation · {direction} input →{' '}
            {direction.toLowerCase()} pulse
          </div>
        </div>
        <div className={s.panel} data-panel="4">
          <small>05 / Edge AI</small>
          <h2>Intelligence inside.</h2>
          <div className={s.wave} aria-hidden="true">
            {Array.from({ length: 48 }, (_, i) => (
              <i
                key={i}
                style={{
                  height: Math.round(
                    3 + Math.abs(Math.sin(i * 0.23) * Math.cos(i * 0.86)) * 28,
                  ),
                  animationDelay: (-i * 9) / 100 + 's',
                }}
              />
            ))}
          </div>
          <ol>
            {[
              'Sound Input',
              'Noise Filtering',
              'AI Classification',
              'Direction Estimation',
              'Haptic Feedback',
            ].map((step, i) => (
              <li key={step} style={{ animationDelay: i * 0.7 + 's' }}>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <div className={s.panel} data-panel="5">
          <small>06 / Haptic feedback</small>
          <h2>Turning sound into touch.</h2>
          <p>
            A sound from the {direction.toLowerCase()} triggers a pulse at the{' '}
            {direction.toLowerCase()} of the helmet, close to the comfort
            padding.
          </p>
        </div>
        <div className={s.panel} data-panel="6">
          <small>07 / Reassembly</small>
          <h2>AeroWave</h2>
          <h3>Feel What You Cannot Hear.</h3>
          <p>A product by Aarvath Mobhitech Pvt. Ltd.</p>
        </div>
        <div className={s.rings} data-ring="mic">
          <i />
          <i />
          <i />
        </div>
        <div className={s.rings} data-ring="motor">
          <i />
          <i />
          <i />
        </div>
        <div className={s.rail}>
          <span>↓ &nbsp; Scroll to explore</span>
          <div>
            <i />
          </div>
          <b>01 / 07</b>
        </div>
      </div>
    </div>
  );
}
