'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, Play, RotateCcw } from 'lucide-react';
import {
  anchors,
  leaders,
  reading,
  sensors,
  ports,
  layers,
  stages,
  specs,
  docs,
} from './data';
import { Lab, Dashboard, useBench } from './Lab';
import Sketch from './Sketch';

const Brand = () => <>TroniX</>;
const ids = [
  'intro',
  'modules',
  'platform',
  'assembly',
  'copper',
  'signal',
  'explore',
  'lab',
  'dashboard',
  'code',
  'specs',
  'final',
];
function PortList({ id, choose }: { id: string; choose: (s: string) => void }) {
  return (
    <select
      aria-label="Connector"
      value={id}
      onChange={(e) => choose(e.target.value)}
    >
      {Object.entries(ports).map(([n, [label]]) => (
        <option key={n} value={n}>
          {n} / {label}
        </option>
      ))}
    </select>
  );
}
export default function Experience() {
  const root = useRef<HTMLDivElement>(null);
  const [mode, set] = useState('loading'),
    [progress, load] = useState(0),
    [port, choose] = useState('J15'),
    [pin, pick] = useState('J15'),
    [view, pose] = useState('Reset'),
    [focus, zoom] = useState(false),
    [tags, label] = useState(true),
    [orbit, enable] = useState(false),
    [wide, expand] = useState(false),
    [query, search] = useState(''),
    [open, explode] = useState(false),
    [manual, toggle] = useState<boolean | null>(null),
    [layer, show] = useState(0),
    [step, change] = useState(0);
  const b = useBench(),
    sensor = sensors.findIndex((a) => a[0] === port),
    current = b.rows[b.index];
  const target = (id: string) => {
    search('');
    choose(id);
    zoom(true);
    pose('Detail');
    enable(false);
  };
  const matches = Object.entries(ports).filter(([id, info]) =>
    [id, ...info].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  function exitViewer() {
    expand(false);
    enable(false);
  }
  useEffect(() => {
    if (!wide) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitViewer();
    };
    const rest = document.querySelectorAll<HTMLElement>(
      '.tx-scene:not(#explore), #resources, .tx-footer, body:has(.tx) footer',
    );
    rest.forEach((el) => (el.inert = true));
    document.addEventListener('keydown', close);
    return () => {
      rest.forEach((el) => (el.inert = false));
      document.removeEventListener('keydown', close);
    };
  }, [wide]);
  useEffect(() => {
    let gone = false,
      release = () => {};
    import('./studio')
      .then(({ mount }) => {
        if (!gone) release = mount(root.current!, load, set, change);
      })
      .catch(() => {
        if (!gone) set('fallback');
      });
    return () => {
      gone = true;
      release();
    };
  }, []);
  const visual = (i: number) => (
    <div className="tx-window">
      {mode === 'fallback' && (
        <Image
          src={
            i === 4 && layer
              ? '/tronix/layer' + (layer - 1) + '.png'
              : '/tronix/studio.jpg'
          }
          fill
          alt="Rev A board visualization"
        />
      )}
      {i === 0 && mode === 'loading' && (
        <div className="tx-load">
          <Brand /> · Initializing hardware {progress}%
        </div>
      )}
      {i === 3 && (
        <div className="tx-labels">
          {leaders.map(([id, name]) => (
            <span data-leader={id} key={id}>
              {name}
              <i />
            </span>
          ))}
        </div>
      )}
      {i === 6 &&
        mode === 'live' &&
        tags &&
        !orbit &&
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
      {i === 7 && mode === 'live' && (
        <svg className="tx-link" aria-hidden="true">
          <path />
          <path pathLength="100" />
          <circle r="5" />
        </svg>
      )}
      {i === 7 && (
        <div className="tx-oled" data-result={current.status}>
          {sensors[b.index][1]} · {reading(b.index, current)} · {current.status}
        </div>
      )}
      {i === 8 && (
        <div className="tx-radio">
          J16 · ESP32 illustration <i>)))</i>
        </div>
      )}
      {i === 10 && <div className="tx-dim">↤ 160 mm × 115 mm ↦</div>}
      {i === 5 && <span className="tx-trace">D42 · HC-SR04 echo</span>}
    </div>
  );
  const scenes = [
    <>
      <small>01 / Electronics testing platform</small>
      <h1>
        <Brand />
      </h1>
      <h3>Test. Understand. Build.</h3>
      <p>
        Connect a sensor, follow its signal and test the response on the TroniX
        shield.
      </p>
      <a className="tx-primary" href="#modules">
        Explore TroniX <ArrowDown size={15} />
      </a>
      <a className="tx-btn" href="#lab">
        <Play size={14} /> Try the Simulator
      </a>
    </>,
    <>
      <small>02 / External modules</small>
      <h2>Testing electronics shouldn’t be complicated.</h2>
      <p>
        Different sensors. Different connections. Different programs. One
        platform brings them together.
      </p>
      <div className="tx-note">Illustrative modules · connected externally</div>
    </>,
    <>
      <small>03 / Shield with illustrative Mega 2560</small>
      <h2>
        One platform.
        <br />
        Multiple possibilities.
      </h2>
      {[
        'Test|Verify sensors and electronic modules.',
        'Diagnose|Understand readings and identify faults.',
        'Experiment|Learn embedded systems at the bench.',
      ].map((s) => (
        <p className="tx-cap" key={s}>
          <strong>{s.split('|')[0]}</strong> {s.split('|')[1]}
        </p>
      ))}
    </>,
    <>
      <small>04 / Assembly</small>
      <h2>Inside the shield.</h2>
      <p>
        Headers, logic and controls lift from the board. Seven headers below
        connect the shield to the Mega.
      </p>
      <button aria-pressed={manual === true} onClick={() => toggle(true)}>
        Explode
      </button>
      <button aria-pressed={manual === false} onClick={() => toggle(false)}>
        Assemble
      </button>
      <button aria-pressed={manual === null} onClick={() => toggle(null)}>
        Scroll
      </button>
      <div className="tx-note">Rev A · Approximate component bodies</div>
    </>,
    <>
      <small>05 / Copper stack</small>
      <h2>
        Engineered.
        <br />
        Layer by layer.
      </h2>
      <p>
        Front and back carry signals. Ground and sensor power occupy separate
        inner planes.
      </p>
      {layers.map((n, j) => (
        <button key={n} aria-pressed={j === layer} onClick={() => show(j)}>
          {n}
        </button>
      ))}
      <div className="tx-note">
        {
          [
            '01 Front · 02 Ground · 03 Sensor power · 04 Back',
            '01 / Front signal',
            '02 / Ground',
            '03 / Sensor 5 V',
            '04 / Back signal',
          ][layer]
        }
        <br />
        Rev A plot visualization · spacing exaggerated
      </div>
    </>,
    <>
      <small>06 / Echo · D42</small>
      <h2>Follow the signal.</h2>
      <p>
        See what happens between input and output. The HC-SR04 echo enters J15,
        crosses a via and reaches pin 13 of J7 on the back layer.
      </p>
      <p className="tx-note">J15.4 → D42 → J7.13</p>
      <p>
        After processing, the Mega drives PASS on a separate circuit and sends a
        result to the ESP32. These steps are simulated.
      </p>
    </>,
    <>
      <small>07 / Hardware explorer</small>
      <h2>Inspect the board.</h2>
      {mode !== 'fallback' && (
        <div>
          {['Top', 'Bottom', 'Reset'].map((v) => (
            <button
              key={v}
              aria-pressed={view === v && !orbit}
              onClick={() => {
                zoom(false);
                enable(false);
                pose(v);
                if (v === 'Reset') explode(false);
              }}
            >
              {v === 'Reset' && <RotateCcw size={13} />}
              {v}
            </button>
          ))}
          <button aria-pressed={open} onClick={() => explode(!open)}>
            {open ? 'Assemble' : 'Explode'}
          </button>
          <button aria-pressed={tags} onClick={() => label(!tags)}>
            Labels
          </button>
          <button aria-pressed={orbit} onClick={() => enable(!orbit)}>
            {orbit ? 'Finish rotation' : 'Rotate / zoom'}
          </button>
          <button
            aria-pressed={wide}
            onClick={() => (wide ? exitViewer() : expand(true))}
          >
            {wide ? 'Exit fullscreen' : 'Fullscreen'}
          </button>
        </div>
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
            if (e.key === 'Escape') search('');
          }}
        />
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
      <PortList id={port} choose={target} />
      <p>
        {ports[port][2] || sensors[sensor]?.[8] || 'Rev A board connection.'}
      </p>
      <div className="tx-note">
        {sensors[sensor]?.[2]} · {ports[port][1]}
      </div>
      {sensor >= 0 && (
        <a
          href="#lab"
          onClick={() => {
            exitViewer();
            b.select(sensor);
          }}
          className="tx-primary"
        >
          Run simulation
        </a>
      )}
      <a
        href="#specs"
        className="tx-btn"
        onClick={() => {
          exitViewer();
          pick(port);
        }}
      >
        View connection
      </a>
    </>,
    <Lab key="lab" bench={b} />,
    <>
      <small>09 / Wireless simulation</small>
      <h2>
        Your entire testing bench.
        <br />
        In your pocket.
      </h2>
      <p>
        Serial2 carries the Mega’s results to the external ESP32. The dashboard
        uses the same inputs and faults as the virtual lab.
      </p>
      <a href="#lab" className="tx-btn">
        Change lab inputs
      </a>
    </>,
    <Sketch key="code" />,
    <>
      <small>11 / Engineering prototype</small>
      <h2>Technical specifications</h2>
      <dl>
        {specs.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <PortList id={pin} choose={pick} />
      <p className="tx-note">
        {pin} · Pad 1 onwards
        <br />
        {ports[pin][1]}
      </p>
    </>,
    <>
      <small>A product of Aarvath</small>
      <h2 className="tx-word">
        <Brand />
      </h2>
      <h3>Built to make engineers.</h3>
      <a className="tx-primary" href="#explore">
        Experience TroniX
      </a>
      <a className="tx-btn" href="/#contact">
        Enquire Now <ArrowUpRight size={15} />
      </a>
    </>,
  ];
  return (
    <div
      ref={root}
      data-mode={mode}
      data-wide={wide}
      data-layer={layer}
      data-manual={String(manual)}
      data-orbit={orbit}
      data-open={open}
      data-view={view}
      data-focus={focus ? port : ''}
      data-port={port}
      data-sensor={b.index}
      data-value={current.value}
      data-status={b.task ? 'BUSY' : current.status}
      data-batch={
        b.task
          ? 'BUSY'
          : b.rows.some((r) => r.status === 'FAIL')
            ? 'FAIL'
            : b.rows.some((r) => r.status === 'PASS')
              ? 'PASS'
              : 'READY'
      }
      data-pinout={pin}
    >
      <nav className="tx-nav">
        <a href="/">
          <Image alt="" src="/shield-logo.png" width={35} height={40} />
          Aarvath
        </a>
        <a href="#explore">Explore</a>
        <a href="#lab">Lab</a>
        <a href="#specs">Specs</a>
        <a href="#resources">Docs</a>
      </nav>
      <canvas
        className="tx-canvas"
        aria-label="TroniX Rev A interactive assembly"
      />
      {scenes.map((content, i) => (
        <div key={i}>
          {i === 11 && (
            <section id="resources">
              <small>Documentation</small>
              <h2>Built to be explored.</h2>
              {docs.map(([name, text, link]) => (
                <details key={name}>
                  <summary>{name}</summary>
                  <p>{text}</p>
                  <a href={link}>Explore section ↗</a>
                </details>
              ))}
            </section>
          )}
          <section id={ids[i]} className="tx-scene" data-scene={i}>
            <div className="tx-frame">
              <div className="tx-copy">{content}</div>
              {visual(i)}
              {i === 8 && <Dashboard bench={b} />}
              {i === 7 && (
                <span className="tx-caption">Illustrative external module</span>
              )}
            </div>
          </section>
        </div>
      ))}
      <nav className="tx-footer" aria-label="TroniX navigation">
        <a href="/">← Aarvath Home</a>
        <a href="#explore">Explore</a>
        <a href="#lab">Lab</a>
        <a href="#dashboard">Dashboard</a>
        <a href="#code">Code</a>
        <a href="#specs">Specs</a>
        <a href="#resources">Docs</a>
        <a href="/aerowave/">
          AeroWave <ArrowUpRight size="1em" aria-hidden="true" />
        </a>
        <a href="/camx/">
          CAMX <ArrowUpRight size="1em" aria-hidden="true" />
        </a>
      </nav>
      <aside className="tx-rail" data-controls={step >= 6 && step <= 10}>
        <a href={'#' + ids[(step + 1) % ids.length]}>
          ↓ {step === 0 ? 'Scroll to explore' : stages[step]}
        </a>
        <div>
          <i />
        </div>
        {String(step + 1).padStart(2, '0')} / 12
      </aside>
    </div>
  );
}
