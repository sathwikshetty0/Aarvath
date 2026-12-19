import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Rows } from '../camx/Demos';
import { Dashboard, useBench } from './Lab';
import { docs, layers, ports, specs, sensors } from './data';
import Sketch from './Sketch';

const tech = [
  [
    'Sensor acquisition',
    'J8',
    'Compare the MQ-2 analog signal on A0 with its digital threshold output on D50.',
  ],
  [
    'Embedded processing',
    'J7',
    'The Mega reads the echo pulse on D42 and uses its duration to calculate distance.',
  ],
  [
    'Hardware diagnostics',
    'D1',
    'D1, D2 and D3 indicate pass, fail and busy. Each LED has its own series resistor.',
  ],
  [
    'Wireless communication',
    'J16',
    'Serial2 links the Mega to an independently powered ESP32 through J16.',
  ],
  [
    'Voltage translation',
    'Q1',
    'Q1 and Q2 bridge the 5 V bus and the 3.3 V BMP280 interface.',
  ],
  [
    'Modular expansion',
    'J22',
    'X1–X10 expose two analog channels, six digital lines and the shared I²C bus.',
  ],
  [
    'Microcontroller testing',
    'J21',
    'Y1–Y8 bring reset, serial and software SPI signals to a classic Nano target.',
  ],
  [
    'Real-time monitoring',
    'J18',
    'The OLED port shares the 5 V I²C bus. The wireless prototype presents readings in a browser.',
  ],
];
const applications = [
  [
    'Engineering laboratories',
    'Compare a known input with the voltage or timing reported by the controller.',
  ],
  [
    'Electronics education',
    'Move a target and relate its distance to the duration of an ultrasonic echo.',
  ],
  [
    'Embedded systems development',
    'Check a sensor harness before integrating it into a larger build.',
  ],
  [
    'IoT prototyping',
    'Follow a reading from a sensor through the Mega to the ESP32 interface.',
  ],
  [
    'Hardware debugging',
    'Isolate a missing echo by checking one connection at a time.',
  ],
  [
    'Component verification',
    'Repeat the same test with a reference module and a replacement.',
  ],
  [
    'Makerspaces',
    'Check shared components before returning them to a parts drawer.',
  ],
  [
    'Technical training',
    'Practise reading pin labels, selecting a test and interpreting a failed response.',
  ],
];
const future = [
  [
    'More sensors and guided experiments',
    'Additional module profiles could include step-by-step experiments.',
  ],
  [
    'Advanced microcontroller testing',
    'More target boards and automated diagnostic reports could extend the Nano interface.',
  ],
  [
    'Shared laboratory management',
    'Instructors could organise remote experiments and review results across benches.',
  ],
  [
    'Fault analysis and IoT integration',
    'Future software could suggest causes for repeated failures and support more connected devices.',
  ],
];
const faq = [
  [
    'What is TroniX?',
    'A sensor testing platform built around a shield for the Arduino Mega 2560. The Rev A design awaits physical validation.',
  ],
  [
    'Who is TroniX designed for?',
    'Students, educators, makers and engineers working with electronic modules.',
  ],
  [
    'Which sensors can be tested?',
    'The 11 simulated tests cover ' +
      sensors.map((s) => s[1]).join(', ') +
      '. The physical modules connect externally.',
  ],
  [
    'Does TroniX require a computer?',
    'The hardware design includes five navigation switches and an external OLED interface for local tests. This simulation runs in a browser.',
  ],
  [
    'How does the wireless dashboard work?',
    'The Mega communicates over serial with an external ESP32. The browser demonstration simulates that link.',
  ],
  [
    'Can additional sensors be connected?',
    'J22 provides X1–X10 for expansion. Each new module needs compatible wiring and firmware.',
  ],
  [
    'Can TroniX test an Arduino Nano?',
    'J21 is designed for a classic 5 V Nano. Its connections and test routines still need hardware validation.',
  ],
  [
    'Is TroniX suitable for engineering colleges?',
    'The simulated tests can support lab exercises in signal acquisition, wiring and diagnostics.',
  ],
  [
    'Is TroniX commercially available?',
    'TroniX is in development. Contact Aarvath about pilot or research enquiries.',
  ],
];
function Accordion({
  entries,
  numbered = false,
}: {
  entries: string[][];
  numbered?: boolean;
}) {
  return (
    <div>
      {entries.map(([q, a], i) => (
        <details key={q}>
          <summary>
            {numbered && <small>0{i + 1} </small>}
            {q}
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function LayerTabs({
  layer,
  show,
}: {
  layer: number;
  show: (n: number) => void;
}) {
  return (
    <div className="cx-tabs">
      {layers.map((l, i) => (
        <button key={l} aria-pressed={layer === i} onClick={() => show(i)}>
          {l}
        </button>
      ))}
    </div>
  );
}
export default function Sections({ open }: { open: () => void }) {
  const [wireless, toggle] = useState(false),
    [index, pick] = useState(0),
    [pin, choose] = useState('J15'),
    [layer, show] = useState(0);
  const phone = useBench();
  return (
    <>
      <section id="platform" className="cx-grid">
        <div>
          <small>01 / In development</small>
          <h2>Two ways to experience TroniX.</h2>
          <div className="cx-tabs">
            {['TroniX Hardware', 'TroniX Wireless Interface'].map((x, i) => (
              <button
                key={x}
                aria-pressed={wireless === !!i}
                onClick={() => toggle(!!i)}
              >
                {x}
              </button>
            ))}
          </div>
          <h3>
            {wireless
              ? 'Follow a test from your phone.'
              : 'Work directly at the bench.'}
          </h3>
          <p>
            {wireless
              ? 'Monitor live readings, test one module or run all eleven from the same browser interface. The simulation shows how the ESP32 link would work.'
              : 'Five switches navigate tests on an external OLED. Three LEDs show test status. Expansion headers support additional modules and a classic Arduino Nano.'}
          </p>
        </div>
        {wireless ? (
          <Dashboard phone bench={phone} />
        ) : (
          <div className="tx-window" data-scene="2">
            <small>Illustrative Mega 2560 beneath shield</small>
          </div>
        )}
      </section>
      <section id="technology">
        <small>02 / Technology</small>
        <h2>Follow each signal.</h2>
        <div className="cx-grid">
          <div className="cx-list">
            {tech.map(([title], i) => (
              <button
                key={title}
                aria-pressed={index === i}
                onClick={() => pick(i)}
              >
                {title}
                <ArrowUpRight size="1em" />
              </button>
            ))}
          </div>
          <div>
            <small>Rev A / {tech[index][1]}</small>
            <div
              className="tx-window"
              data-scene="1"
              data-tech={tech[index][1]}
            />
            <p>{tech[index][2]}</p>
          </div>
        </div>
      </section>
      <section className="cx-grid" id="hardware">
        <div id="specs">
          <small>03 / Engineering prototype</small>
          <h2>TroniX Rev A.</h2>
          <Rows items={specs.map((row) => row.join('|'))} />
          <button className="cx-primary" onClick={open} id="explore">
            Explore in 3D <ArrowUpRight size={16} />
          </button>
        </div>
        <div>
          <div className="tx-window" data-scene="10" data-pinout={pin} />
          <small>↤ 160 mm × 115 mm ↦</small>
          <select
            aria-label="Connection"
            value={pin}
            onChange={(e) => choose(e.target.value)}
          >
            {Object.entries(ports).map(([k, [name]]) => (
              <option key={k} value={k}>
                {k} / {name}
              </option>
            ))}
          </select>
          <p>Pad 1 onwards · {ports[pin][1]}</p>
        </div>
      </section>
      <section id="copper" className="cx-grid">
        <div>
          <small>04 / Copper stack</small>
          <h2>Layer by layer.</h2>
          <p>
            Signal traces run on the outer faces. The inner planes distribute
            ground and sensor power.
          </p>
          <LayerTabs layer={layer} show={show} />
          <small>Rev A plots · spacing exaggerated</small>
        </div>
        <div
          className="tx-window"
          data-scene="4"
          data-layer={layer}
          style={{
            backgroundImage:
              layer === 5
                ? 'url(/tronix/board.png)'
                : layer
                  ? 'url(/tronix/layer' + (layer - 1) + '.png)'
                  : undefined,
          }}
        />
      </section>
      <section className="cx-grid" id="applications">
        <div>
          <small>05 / Applications</small>
          <h2>From classroom to workbench.</h2>
        </div>
        <Accordion entries={applications} numbered />
      </section>
      <section id="code" className="cx-grid">
        <Sketch />
        <div className="tx-window" data-scene="9" />
      </section>
      <section id="future" className="cx-grid">
        <div>
          <small>06 / Future possibilities</small>
          <h2>Beyond the bench.</h2>
        </div>
        <Accordion entries={future} numbered />
      </section>
      <section>
        <small>07 / Proposed phases</small>
        <h2>Development roadmap.</h2>
        {[
          'Concept development',
          'Functional prototype',
          'Custom PCB development · Rev A designed',
          'Hardware validation · pending',
          'Product refinement',
          'Pilot deployment',
          'Commercial development',
        ].map((x, i) => (
          <div className="cx-phase" key={x}>
            <small>Phase 0{i + 1}</small>
            {x}
          </div>
        ))}
      </section>
      <section id="resources">
        <small>Reference / Prototype</small>
        <h2>Documentation.</h2>
        {docs.map(([name, txt, link]) => (
          <details key={name}>
            <summary>{name}</summary>
            <p>{txt}</p>
            <a href={link}>
              Explore section <ArrowUpRight size={15} />
            </a>
          </details>
        ))}
      </section>
      <section id="faq">
        <small>08 / FAQ</small>
        <h2>Questions and answers.</h2>
        <Accordion entries={faq} />
      </section>
    </>
  );
}
