'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X, Maximize, Minimize } from 'lucide-react';
import Film from './Film';
import Sections, { LayerTabs } from './Sections';
import { Lab, Dashboard, useBench } from './Lab';
import { anchors, ports, reading, sensors } from './data';
const links = ['Overview', 'Technology', 'Hardware', 'Platform', 'FAQ', 'Lab'];
export default function Experience() {
  const root = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    lab = useRef<HTMLElement>(null);
  const [menu, show] = useState(false),
    [mode, set] = useState('loading'),
    [wide, expand] = useState(false),
    [viewer, view] = useState(false),
    [pose, move] = useState('Studio'),
    [spread, slide] = useState(0),
    [query, search] = useState(''),
    [port, choose] = useState('J15'),
    [tags, label] = useState(true),
    [layer, pick] = useState(0),
    [reset, resetView] = useState(0);
  const b = useBench(),
    r = b.rows[b.index],
    sensor = sensors.findIndex((s) => s[0] === port);
  function preset(x: string) {
    move(x);
    slide(x === 'Exploded' ? 100 : 0);
    resetView((n) => n + 1);
  }
  function open() {
    preset('Studio');
    view(true);
    dialog.current?.showModal();
  }
  function target(id: string) {
    choose(id);
    search('');
    preset('Detail');
  }
  useEffect(() => {
    let gone = false,
      release = () => {};
    import('./studio')
      .then(({ mount }) => {
        if (!gone) release = mount(root.current!, set);
      })
      .catch(() => {
        if (!gone) set('fallback');
      });
    return () => {
      gone = true;
      release();
    };
  }, []);
  useEffect(() => {
    if (!wide) return;
    const el = lab.current!,
      close = (e: KeyboardEvent) => {
        if (e.key === 'Escape') expand(false);
      };
    const rest = [
      ...Array.from(root.current!.children),
      document.querySelector('footer'),
    ].filter((x): x is HTMLElement => x instanceof HTMLElement && x !== el);
    rest.forEach((x) => (x.inert = true));
    el.scrollTop = 0;
    document.addEventListener('keydown', close);
    return () => {
      rest.forEach((x) => (x.inert = false));
      document.removeEventListener('keydown', close);
    };
  }, [wide]);
  const matches = Object.entries(ports).filter(([id, info]) =>
    [id, ...info].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div
      ref={root}
      data-mode={mode}
      data-wide={wide}
      data-viewer={viewer}
      data-reset={reset}
    >
      <header>
        <a className="cx-brand" href="/" aria-label="Back to Aarvath">
          <span />
          Aarvath
        </a>
        <nav className={menu ? 'expanded' : ''} onClick={() => show(false)}>
          {links.map((x) => (
            <a key={x} href={'#' + x.toLowerCase()}>
              {x}
            </a>
          ))}
        </nav>
        <a className="cx-primary" href="#contact" onClick={() => show(false)}>
          Enquire Now <ArrowUpRight size={16} />
        </a>
        <button
          className="cx-menu"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => show(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <Film open={open} />
      <Sections open={open} />
      <section
        id="lab"
        ref={lab}
        data-sensor={b.index}
        data-value={r.value}
        data-status={r.status}
        data-fault={r.fault}
      >
        <div className="tx-lab-head">
          <div>
            <small>Interactive experience</small>
            <h2>Try TroniX.</h2>
          </div>
          <p>
            Explore the hardware. Test the sensors.
            <br />
            Experience TroniX without owning one.
          </p>
          <button
            aria-label={wide ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => expand(!wide)}
          >
            {wide ? <Minimize size={17} /> : <Maximize size={17} />}
            <span>{wide ? 'Exit fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
        <div className="cx-grid tx-bench">
          <div className="tx-instrument">
            <div className="tx-preview">
              <div className="tx-window" data-scene="7">
                {mode === 'live' && (
                  <svg className="tx-link" aria-hidden="true">
                    <path />
                    <path pathLength="100" />
                    <circle r="5" />
                  </svg>
                )}
              </div>
              <div className="tx-meter">
                <span>
                  {sensors[b.index][0]} / {sensors[b.index][1]}
                </span>
                <span>{reading(b.index, r)}</span>
                <b data-result={r.status}>{r.status}</b>
              </div>
              <small>
                {mode === 'live'
                  ? 'Drag to rotate · Pinch or scroll to zoom'
                  : 'Board preview'}{' '}
                · Simulated
              </small>
            </div>
            <Lab bench={b} key={reset} />
          </div>
          <Dashboard
            bench={{
              ...b,
              reset: () => {
                b.reset();
                resetView((n) => n + 1);
              },
            }}
          />
        </div>
      </section>
      <section className="cx-grid" id="contact">
        <div id="final">
          <small>A product of Aarvath.</small>
          <h2>TroniX</h2>
          <h3>Built to make engineers.</h3>
          <div className="cx-tabs">
            <button className="cx-primary" onClick={open}>
              Explore Hardware
            </button>
            <a className="cx-secondary" href="/#contact">
              Enquire Now <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <div className="tx-window" data-scene="11" />
      </section>
      <nav className="cx-footer" aria-label="TroniX navigation">
        <a href="/">← Aarvath Home</a>
        {[...links, 'Code', 'Resources', 'Contact'].map((x) => (
          <a key={x} href={'#' + x.toLowerCase()}>
            {x}
          </a>
        ))}
        <a href="/camx/">CAMX ↗</a>
        <a href="/aerowave/">AeroWave ↗</a>
      </nav>
      <dialog
        ref={dialog}
        className="cx-view"
        aria-label="Product viewer"
        onClose={() => view(false)}
      >
        <button
          className="cx-close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <div
          className="tx-window"
          data-scene="6"
          data-view={pose}
          data-focus={pose === 'Detail' ? port : ''}
          data-open={spread}
          data-layer={layer}
        >
          {mode === 'live' &&
            tags &&
            pose !== 'Layers' &&
            anchors.map((id) => (
              <button
                key={id}
                data-pin={id}
                onClick={() => target(id)}
                aria-label={id + ' ' + ports[id][0]}
              >
                {id}
              </button>
            ))}
        </div>
        <div className="cx-controls">
          <small>
            {mode === 'live'
              ? 'Drag to orbit · Pinch or scroll to zoom'
              : 'Studio preview · 3D unavailable or loading'}
          </small>
          {mode === 'live' && (
            <>
              <div className="cx-tabs">
                {['Front', 'Back', 'Top', 'Exploded', 'Layers', 'Reset'].map(
                  (x) => (
                    <button
                      key={x}
                      aria-pressed={pose === x}
                      onClick={() => preset(x)}
                    >
                      {x}
                    </button>
                  ),
                )}
                <button aria-pressed={tags} onClick={() => label(!tags)}>
                  Labels
                </button>
              </div>
              {pose === 'Layers' ? (
                <LayerTabs layer={layer} show={pick} />
              ) : (
                <label>
                  Assembly{' '}
                  <input
                    type="range"
                    value={spread}
                    onChange={(e) => slide(+e.target.value)}
                  />{' '}
                  {spread}%
                </label>
              )}
            </>
          )}
          <div className="tx-search">
            <input
              type="search"
              aria-label="Search components"
              placeholder="Search components or pins"
              value={query}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches.length) target(matches[0][0]);
              }}
            />
            <select
              aria-label="Connector"
              value={port}
              onChange={(e) => target(e.target.value)}
            >
              {Object.entries(ports).map(([id, [name]]) => (
                <option value={id} key={id}>
                  {id} / {name}
                </option>
              ))}
            </select>
            {query && (
              <div>
                {matches.length
                  ? matches.map(([id, [name]]) => (
                      <button key={id} onClick={() => target(id)}>
                        {id} / {name}
                      </button>
                    ))
                  : 'No matching components'}
              </div>
            )}
          </div>
          <div className="tx-note">
            {ports[port][2] || sensors[sensor]?.[8]} {ports[port][1]}
          </div>
          {sensor >= 0 && (
            <a
              href="#lab"
              onClick={() => {
                dialog.current?.close();
                if (!b.task) b.select(sensor);
              }}
            >
              Run simulation ↗
            </a>
          )}
        </div>
      </dialog>
    </div>
  );
}
