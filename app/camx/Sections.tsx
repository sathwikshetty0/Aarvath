import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { faq, future, phases, specs, tech } from './data';
import Road from './Road';
import { Phone, Rows, Wallet } from './Demos';
export default function Sections({
  open,
  join,
}: {
  open: () => void;
  join: (s: string) => void;
}) {
  const [device, switchMode] = useState(false),
    [index, pick] = useState(0),
    [split, slide] = useState(48),
    [status, set] = useState('Draft');
  return (
    <>
      <section id="platform" className="cx-grid">
        <div>
          <small>01 / In development</small>
          <h2>Two ways to experience CAMX.</h2>
          <div className="cx-tabs">
            {['CAMX Platform', 'CAMX Device'].map((x, i) => (
              <button
                key={x}
                aria-pressed={device === !!i}
                onClick={() => switchMode(!!i)}
              >
                {x}
              </button>
            ))}
          </div>
          <h3>
            {device
              ? 'Intelligence built into your drive.'
              : 'Already own a dashcam?'}
          </h3>
          <p>
            {device
              ? 'The dual-camera prototype would combine on-device processing, GPS and cellular connectivity to detect events automatically and capture evidence securely.'
              : 'Upload recordings from an existing camera for AI analysis. Review extracted clips of potential violations and track submitted reports.'}
          </p>
        </div>
        {device ? (
          <div className="cx-slot" id="device" />
        ) : (
          <Phone frame={0.45} status={status} submit={() => set('Submitted')} />
        )}
      </section>
      <section id="technology">
        <small>02 / Computer vision</small>
        <h2>Built to understand the road.</h2>
        <div className="cx-grid">
          <div className="cx-list">
            {tech.map(([title], i) => (
              <div key={title}>
                {(i === 0 || i === 6) && (
                  <small>
                    {i ? 'Planned research' : 'Proposed prototype priorities'}
                  </small>
                )}
                <button aria-pressed={index === i} onClick={() => pick(i)}>
                  {title} <span><ArrowUpRight size="1em" aria-hidden="true" /></span>
                </button>
              </div>
            ))}
          </div>
          <div>
            <small>Simulated output / {index + 1}</small>
            <div className="cx-sample">
              <Road
                frame={index / 10}
                focus={index}
                ai={index !== 3}
                key={index}
              />
              <strong>
                {
                  [
                    'KA •• XXXX',
                    'Helmet uncertain',
                    'Red · crossing check',
                    'Face and plate masked',
                    'Hash 83af… · match',
                    'CX-040 ≈ CX-041',
                    '3 riders?',
                    'Opposing direction',
                    'Lane boundary crossed',
                    'Junction 04',
                  ][index]
                }
              </strong>
            </div>
            <p>{tech[index][1]}</p>
          </div>
        </div>
      </section>
      <section id="hardware" className="cx-grid">
        <div>
          <small>03 / Proposed hardware</small>
          <h2>CAMX device.</h2>
          <Rows items={specs.map((row) => row.join('|'))} />
          <button className="cx-primary" onClick={open}>
            Explore in 3D <ArrowUpRight size="1em" aria-hidden="true" />
          </button>
        </div>
        <div id="spec" className="cx-slot" />
      </section>
      <section className="cx-grid">
        <div>
          <small>04 / Proposed rewards</small>
          <h2>Make every contribution count.</h2>
          <p>
            Review footage only when safely parked. Never follow a vehicle to
            record an incident.
          </p>
          <p>
            Detection → Submission → Verification → Authority approval → Fine
            settlement → Reward eligibility
          </p>
          <p>
            Any incentive would require authorised partnerships and applicable
            approvals. Earnings are never guaranteed.
          </p>
        </div>
        <div className="cx-panel">
          <small>Demo wallet</small>
          <Wallet />
        </div>
      </section>
      <section id="privacy">
        <small>05 / Proposed safeguards</small>
        <h2>Privacy by design.</h2>
        <div className="cx-grid">
          <div>
            <div className="cx-compare">
              <Road mask={false} />
              <div style={{ clipPath: 'inset(0 0 0 ' + split + '%)' }}>
                <Road />
              </div>
              <i style={{ left: split + '%' }} />
            </div>
            <input
              type="range"
              aria-label="Compare simulated masking"
              value={split}
              onChange={(e) => slide(+e.target.value)}
            />
            <small>Sample frame / masked preview</small>
          </div>
          <div>
            <p>
              Share only relevant frames. Anonymise faces, restrict plate
              visibility and limit evidence access to authorised reviewers.
            </p>
            <p>
              Plans include encrypted communication, device authentication,
              evidence hashing, access logs, limited retention and secure
              deletion. These safeguards await implementation and independent
              verification.
            </p>
            <details id="policy">
              <summary>Privacy policy for enquiries</summary>When you submit a
              form, Aarvath uses the details you provide to respond about CAMX
              through its configured email service. Contact hello@aarvath.com to
              request access or deletion. Please leave incident details out of
              enquiries.
            </details>
          </div>
        </div>
      </section>
      <section id="future" className="cx-grid">
        <div>
          <small>06 / Future opportunities</small>
          <h2>Beyond the dashcam.</h2>
          <svg
            viewBox="0 0 480 220"
            aria-label="Illustration of connected road segments"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={'translate(0 ' + i * 11 + ')'}>
                <path
                  d="M0 60L138 4L330 88L480 21M90 98L354 0"
                  fill="none"
                  stroke={i === 0 ? 'var(--color-accent)' : '#393939'}
                />
                <circle
                  cx={138 + i * 14}
                  cy={4 + i * 6}
                  r="3"
                  fill="var(--color-accent)"
                />
              </g>
            ))}
          </svg>
        </div>
        <Accordion entries={future} numbered />
      </section>
      <section>
        <small>07 / Proposed phases</small>
        <h2>Development roadmap.</h2>
        {phases.map((x, i) => (
          <div key={x} className="cx-phase">
            <small>Phase 0{i + 1}</small>
            {x}
          </div>
        ))}
      </section>
      <section id="faq">
        <small>08 / FAQ</small>
        <h2>Questions and answers.</h2>
        <Accordion entries={faq} />
      </section>
      <section id="contact" className="cx-grid">
        <div>
          <small>CAMX / Under development</small>
          <h2>The future of road safety starts with your drive.</h2>
          <div className="cx-tabs">
            <button className="cx-primary" onClick={() => join('Waitlist')}>
              Join the Waitlist
            </button>
            <button
              className="cx-secondary"
              onClick={() => join('Partnership')}
            >
              Partner With Us
            </button>
          </div>
        </div>
        <div className="cx-slot" id="final" />
      </section>
    </>
  );
}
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
            {numbered && <small>0{i + 1}　</small>}
            {q}
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
