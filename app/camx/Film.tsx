import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Box,
  Play,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { chapters, stops } from './data';
import Road from './Road';
import { Desk, Evidence, Phone, Pipeline } from './Demos';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function Film({
  view,
  slider,
  open,
}: {
  view: string;
  slider: number;
  open: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    track = useRef<HTMLDivElement>(null);
  const [t, set] = useState(0),
    [ai, toggle] = useState(true),
    [status, decide] = useState('Draft'),
    [ready, loaded] = useState(false);
  const settings = useRef({ view, slider });
  settings.current = { view, slider };
  useEffect(() => {
    const c = canvas.current!,
      rail = track.current!,
      abort = new AbortController(),
      motion = matchMedia('(prefers-reduced-motion: reduce)');
    let lastMode = '',
      lastSlider = -1,
      started = 0;
    let draw: Awaited<ReturnType<typeof import('./studio').studio>>,
      raf = 0,
      x = 0,
      y = 0,
      p = 0,
      dirty = true,
      last = 0;
    function measure() {
      const rect = rail.getBoundingClientRect();
      p =
        15 *
        clamp(-rect.top / (rect.height - rail.firstElementChild!.clientHeight));
      set(p);
      dirty = true;
    }
    function pointer(e: PointerEvent) {
      x = e.clientX / innerWidth - 0.5;
      y = e.clientY / innerHeight - 0.5;
    }
    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      const { view, slider } = settings.current;
      if (!draw || document.hidden) return;
      if (!started) started = now;
      const changed = view !== lastMode || slider !== lastSlider;
      const animate =
        (!view && !motion.matches && (p < 1 || (p >= 12.45 && p < 15))) ||
        now - started < 1250;
      if (!dirty && !changed && (!animate || now - last < 45)) return;
      lastMode = view;
      lastSlider = slider;
      last = now;
      dirty = false;
      const slot =
        p >= 15
          ? Array.from(document.querySelectorAll<HTMLElement>('.cx-slot')).find(
              (el) => {
                const r = el.getBoundingClientRect();
                return r.bottom > 0 && r.top < innerHeight;
              },
            )
          : null;
      const mode = view ? 'view' + view : slot?.id || 'film';
      const rect = (
        view ? null : slot || rail.firstElementChild
      )?.getBoundingClientRect();
      const visible = view || slot || p < 6.25 || (p >= 12.45 && p < 15);
      c.hidden = !visible;
      if (!visible) return;
      Object.assign(c.style, {
        top: (rect?.top || 0) + 'px',
        left: (rect?.left || 0) + 'px',
        width: (rect?.width || innerWidth) + 'px',
        height: (rect?.height || innerHeight) + 'px',
        zIndex: view ? '102' : slot ? '3' : '1',
        pointerEvents: view ? 'auto' : 'none',
        opacity:
          view || slot
            ? '1'
            : String(
                p > 12 ? clamp((p - 12.45) * 3) : 1 - clamp((p - 6.02) * 5),
              ),
      });
      // Reduced motion keeps each hardware chapter at a stable pose.
      const pose =
        motion.matches && p < 6.24
          ? p < 0.65
            ? 0
            : p < 1.8
              ? 1
              : p < 4.5
                ? Math.max(2.3, Math.round(p * 4) / 4)
                : p < 5.5
                  ? 5
                  : 5.68
          : p;
      draw(
        view || slot ? 0 : pose,
        motion.matches ? 0 : now / 1000,
        mode,
        slider,
        motion.matches ? 0 : x,
        motion.matches ? 0 : y,
        motion.matches,
      );
    }
    c.addEventListener(
      'webglcontextlost',
      () => {
        document.querySelector('.cx')?.classList.remove('cx-ready');
        loaded(false);
      },
      { signal: abort.signal },
    );
    c.addEventListener(
      'webglcontextrestored',
      () => {
        document.querySelector('.cx')?.classList.add('cx-ready');
        loaded(true);
        dirty = true;
      },
      { signal: abort.signal },
    );
    const observer = new MutationObserver(() => {
      dirty = true;
    });
    observer.observe(document.querySelector('.cx #platform')!, {
      childList: true,
      subtree: true,
    });
    measure();
    window.addEventListener('scroll', measure, {
      passive: true,
      signal: abort.signal,
    });
    window.addEventListener('resize', measure, { signal: abort.signal });
    window.addEventListener('pointermove', pointer, { signal: abort.signal });
    import('./studio')
      .then((m) =>
        !abort.signal.aborted
          ? m.studio(c, abort.signal, () => {
              dirty = true;
            })
          : undefined,
      )
      .then((fn) => {
        if (fn) {
          draw = fn;
          dirty = true;
          loaded(true);
          document.querySelector('.cx')?.classList.add('cx-ready');
        }
      })
      .catch(() => loaded(false));
    raf = requestAnimationFrame(loop);
    return () => {
      document.querySelector('.cx')?.classList.remove('cx-ready');
      observer.disconnect();
      abort.abort();
      cancelAnimationFrame(raf);
    };
  }, []);
  const ramp = (a: number, b: number) => clamp((t - a) / (b - a)),
    fade = (a: number, b: number) =>
      Math.min(ramp(a, a + 0.25), 1 - ramp(b - 0.25, b));
  const stage = [
    0, 0.65, 1.8, 4.5, 5.55, 6.24, 7.25, 8.25, 9.6, 10.8, 12.75,
  ].reduce((n, s, i) => (t >= s ? i : n), 0);
  const frame = ramp(6, 9.35);
  const jump = (i: number) => (location.hash = 'stage-' + i);
  return (
    <>
      <div ref={track} className="cx-track" id="overview">
        <div className="cx-stage" data-stage={stage}>
          <canvas
            hidden
            aria-label="Interactive CAMX dual-camera model and city network"
            ref={canvas}
          />
          {!ready && (t < 6.2 || t > 12.45) && (
            <div
              className="cx-poster"
              style={{
                backgroundImage:
                  'url(/camx/' +
                  (t > 1.9 && t < 4.75 ? 'Exploded' : 'Studio') +
                  '.webp)',
              }}
            />
          )}
          {[0, 1, 2].map((i) => (
            <div key={i} hidden className="cx-pin">
              <span />
              <i />
            </div>
          ))}
          {t < 0.85 && (
            <div
              className="cx-hero"
              style={{
                opacity: 1 - ramp(0.04, 0.82),
                transform: 'translateY(' + -t * 14 + 'vh)',
              }}
            >
              <small>01 / AI-powered road intelligence</small>
              <h1>CAMX</h1>
              <h2>Every Drive. A Safer Road.</h2>
              <p>
                Transform everyday dashcam footage into actionable road safety
                intelligence.
              </p>
              <div className="cx-tabs">
                <a className="cx-primary" href="#stage-1">
                  Explore CAMX <ArrowDown size={17} />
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
              style={{ opacity: 1 - ramp(0.04, 0.56) }}
            >
              <Box size={17} /> Explore in 3D <ArrowUpRight size={14} />
            </button>
          )}
          {t > 0.65 && t < 5.65 && (
            <div
              className="cx-heading"
              style={{
                opacity:
                  t < 1.8
                    ? fade(0.65, 1.8)
                    : t < 4.5
                      ? fade(1.8, 4.5)
                      : fade(4.5, 5.65),
              }}
            >
              <small>
                {t < 1.8
                  ? 'Dual-camera system'
                  : t < 4.5
                    ? 'Conceptual hardware architecture'
                    : 'CAMX / Assembly'}
              </small>
              <h2>
                {t < 1.8
                  ? 'Intelligence. In every frame.'
                  : t < 4.5
                    ? 'Engineered from within.'
                    : 'One device. A connected ecosystem.'}
              </h2>
              {t >= 1.8 && t < 4.5 && (
                <p>
                  Explore the technology behind connected road intelligence.
                </p>
              )}
            </div>
          )}
          {t >= 5.94 && t < 9.85 && (
            <div
              className="cx-feed"
              style={{
                opacity: ramp(5.94, 6.22) * (1 - ramp(9.45, 9.85)),
                clipPath: 'circle(' + ramp(5.94, 6.25) * 73 + '% at 50% 50%)',
                transform:
                  'translate(' +
                  (-21 * ramp(8.2, 8.8) + 21 * ramp(9.25, 9.8)) +
                  '%,0) scale(' +
                  (1 - 0.45 * ramp(8.2, 8.8) - 0.33 * ramp(9.25, 9.8)) +
                  ')',
              }}
            >
              <Road frame={frame} ai={t >= 8.25 || (ai && t > 7.25)} />
              {t > 8.2 && (
                <div
                  className="cx-strip"
                  style={{ opacity: 1 - ramp(9.2, 9.48) }}
                >
                  {Array.from({ length: 8 }, (_, i) => (
                    <div
                      key={i}
                      style={{ opacity: i < ramp(8.2, 9.45) * 8 ? 1 : 0.35 }}
                    >
                      <Road frame={i / 8} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {t >= 6.24 && t < 12.78 && (
            <div className="cx-demo" style={{ opacity: fade(6.24, 12.78) }}>
              <small>Simulation / fictional data & scores</small>
              <h2>
                {t < 6.9
                  ? 'The road sees everything.'
                  : t < 7.25
                    ? 'Most of it goes unreported.'
                    : t < 8.25
                      ? 'See what others miss.'
                      : t < 9.6
                        ? 'From footage to evidence.'
                        : t < 10.8
                          ? 'Your drive. Your dashboard.'
                          : 'Detected by AI. Reviewed by authorities.'}
              </h2>
              {t >= 7.25 && t < 8.25 && (
                <div className="cx-tabs">
                  {['Original Footage', 'CAMX AI'].map((x, i) => (
                    <button
                      key={x}
                      aria-pressed={ai === !!i}
                      onClick={() => toggle(!!i)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
              )}
              {t >= 8.25 && t < 9.6 && (
                <div
                  className="cx-evidence"
                  style={{ opacity: fade(8.25, 9.6) }}
                >
                  <Evidence frame={ramp(8.25, 9.55)} />
                </div>
              )}
              {t >= 9.6 && t < 10.8 && (
                <div
                  style={{
                    opacity: fade(9.6, 10.8),
                    transform: 'scale(' + (1 - 0.3 * ramp(10.48, 10.8)) + ')',
                  }}
                >
                  <Phone
                    frame={frame}
                    status={status}
                    submit={() => decide('Submitted')}
                  />
                </div>
              )}
              {t >= 10.8 && t < 11.65 && (
                <Pipeline progress={ramp(10.8, 11.6)} />
              )}
              {t >= 11.65 && (
                <div
                  style={{
                    transform:
                      'perspective(1000px) rotateX(' +
                      -18 * ramp(12.25, 12.68) +
                      'deg)',
                  }}
                >
                  <Desk status={status} decide={decide} />
                </div>
              )}
            </div>
          )}
          {t >= 12.75 && (
            <div
              className="cx-heading"
              style={{ opacity: t < 14 ? fade(12.75, 14) : fade(14, 15) }}
            >
              <small>Connected city / concept</small>
              <h2>
                {t < 14
                  ? 'One camera. A million possibilities.'
                  : 'Every drive. A safer road.'}
              </h2>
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
                  aria-current={stage === i ? 'step' : undefined}
                  href={'#stage-' + i}
                />
              ))}
            </div>
            <span>
              <b>{String(stage + 1).padStart(2, '0')}</b> / 11　
              {chapters[stage]}
            </span>
            <button
              aria-label="Previous chapter"
              onClick={() => jump((stage + 10) % 11)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Next chapter"
              onClick={() => jump((stage + 1) % 11)}
            >
              <ChevronRight />
            </button>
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
    </>
  );
}
