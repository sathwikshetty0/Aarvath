import { useState } from 'react';
import Road from './Road';
import { event, pipeline } from './data';
export function Rows({ items }: { items: string[] }) {
  return (
    <div>
      {items.map((s) => {
        const [title, value] = s.split('|');
        return (
          <div className="cx-row" key={title}>
            <span>{title}</span>
            <strong>{value}</strong>
          </div>
        );
      })}
    </div>
  );
}
export function Wallet() {
  const [filter, set] = useState('All');
  return (
    <>
      <Rows
        items={[
          'Reports submitted|4',
          'Approved|2',
          'Rejected|1',
          'Pending rewards|₹40',
          'Settled rewards|₹25',
        ]}
      />
      <small>Transaction history · fictional</small>
      <div className="cx-tabs">
        {['All', 'Pending', 'Settled'].map((x) => (
          <button key={x} aria-pressed={x === filter} onClick={() => set(x)}>
            {x}
          </button>
        ))}
      </div>
      <Rows
        items={['CX-039 · Pending|₹40', 'CX-021 · Settled|₹25'].filter(
          (x) => filter === 'All' || x.includes(filter),
        )}
      />
    </>
  );
}
const screens = [
  'Dashboard',
  'Video upload',
  'Connected devices',
  'Recording history',
  'Detected violations',
  'Report submission',
  'Verification status',
  'Case tracking',
  'Earnings',
  'Profile',
];
export function Phone({
  frame,
  status,
  submit,
}: {
  frame: number;
  status: string;
  submit: () => void;
}) {
  const [screen, set] = useState(0),
    [upload, load] = useState(false),
    [connected, toggle] = useState(true);
  return (
    <div className="cx-phone">
      <div className="cx-row">
        <button onClick={() => set(0)}>CAMX</button>
        <small>App concept</small>
      </div>
      <select
        aria-label="App screen"
        value={screen}
        onChange={(e) => set(+e.target.value)}
      >
        {screens.map((x, i) => (
          <option key={x} value={i}>
            {x}
          </option>
        ))}
      </select>
      {screen !== 8 && screen !== 9 && <Road ai frame={frame} />}
      {screen === 0 && (
        <>
          <Rows
            items={[
              'CX-041|' + status,
              'Review window|3 days',
              'Recording history|7 days',
            ]}
          />
          <button className="cx-primary" onClick={() => set(4)}>
            Review event →
          </button>
        </>
      )}
      {screen === 1 && (
        <button onClick={() => load(true)}>
          {upload ? 'Sample processed · 1 flag' : 'Upload sample drive.mp4'}
        </button>
      )}
      {screen === 2 && (
        <button onClick={() => toggle(!connected)}>
          CAMX 01 · {connected ? 'Disconnect' : 'Reconnect'}
        </button>
      )}
      {screen === 3 && (
        <>
          <p>Last 7 days</p>
          {['Today · 08:42', 'Yesterday · 11:20'].map((x, i) => (
            <details key={x}>
              <summary>{x}</summary>
              {i ? 'No flags' : 'CX-041 · Scooter'}
            </details>
          ))}
        </>
      )}
      {screen === 4 && (
        <>
          <p>Possible missing helmet · 3 days to review</p>
          <button onClick={() => set(5)}>Open CX-041 →</button>
        </>
      )}
      {screen === 5 && (
        <button
          disabled={status !== 'Draft'}
          onClick={() => {
            submit();
            set(6);
          }}
        >
          {status === 'Draft' ? 'Submit demo report' : status}
        </button>
      )}
      {(screen === 6 || screen === 7) && (
        <Rows items={['Case|CX-041', 'Review|' + status, 'Settlement|None']} />
      )}
      {screen === 8 && <Wallet />}
      {screen === 9 && (
        <Rows
          items={['Driver|Demo 01', 'City|Bengaluru', 'Account|Simulation']}
        />
      )}
    </div>
  );
}
export function Evidence({ frame }: { frame: number }) {
  const checks = [
    'Extracting 6 seconds',
    'Masking plates and faces',
    'Checking duplicates',
    'Comparing clip hash',
    'Queued for secondary review',
  ];
  return (
    <div className="cx-panel">
      <Rows items={event} />
      <small>{checks[Math.min(4, Math.floor(frame * 5))]}</small>
      <p>
        Uploads have no device proof. The proposed device would sign clips at
        capture.
      </p>
    </div>
  );
}
const admin = [
  'System health|Sandbox online',
  'Device management|CAMX 01 · test unit',
  'User management|Reviewer 02',
  'Model performance|2 flags to inspect',
  'Duplicate reports|CX-040 · linked',
  'Fraud monitoring|1 repeat upload',
  'Audit logs|08:46 · Preview opened',
  'Reward management|2 sample entries',
];
export function Desk({
  status,
  decide,
}: {
  status: string;
  decide: (s: string) => void;
}) {
  const [tab, set] = useState(0),
    [reason, choose] = useState('Obstructed view'),
    [pos, seek] = useState(50);
  return (
    <div className="cx-panel cx-desk">
      <div className="cx-tabs">
        {['Authority', 'Administration'].map((x, i) => (
          <button key={x} onClick={() => set(i)} aria-pressed={tab === i}>
            {x}
          </button>
        ))}
        <small>Fictional cases</small>
      </div>
      {tab ? (
        <>
          {admin.map((x) => (
            <details key={x}>
              <summary>{x.split('|')[0]}</summary>
              {x.split('|')[1]}
            </details>
          ))}
        </>
      ) : (
        <div className="cx-grid">
          <div>
            <Road ai frame={pos / 100} />
            <input
              aria-label="Review evidence"
              type="range"
              value={pos}
              onChange={(e) => seek(+e.target.value)}
            />
            <small>Evidence viewer · 06 s</small>
          </div>
          <div>
            <Rows
              items={[
                'Pending reports|' +
                  (status === 'Draft' || status === 'Submitted' ? 1 : 0),
                ...event.slice(0, 2),
                event[3],
                'Verification|Hash matched · unique',
                'Case|' +
                  (status === 'Draft' ? 'Sample awaiting review' : status),
                'Challan / settlement|None',
              ]}
            />
            <select
              aria-label="Rejection reason"
              onChange={(e) => choose(e.target.value)}
            >
              <option>Obstructed view</option>
              <option>Duplicate</option>
              <option>Insufficient context</option>
            </select>
            <div className="cx-tabs">
              <button onClick={() => decide('Approved')}>Approve</button>
              <button onClick={() => decide('Rejected · ' + reason)}>
                Reject
              </button>
              <button onClick={() => decide('Draft')}>Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export function Pipeline({ progress }: { progress: number }) {
  return (
    <div className="cx-flow">
      {pipeline.map((x, i) => (
        <span
          key={x}
          style={{ color: i <= progress * 7 ? 'var(--color-accent)' : '#aaa' }}
        >
          {x}
        </span>
      ))}
      <i style={{ left: progress * 97 + '%' }}>CX-041</i>
    </div>
  );
}
