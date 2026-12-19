import { useEffect, useState } from 'react';
import { sensors, ports, initial, reading, result, Reading } from './data';

export function useBench() {
  const [rows, set] = useState(() => sensors.map((_, i) => initial(i)));
  const [index, select] = useState(7);
  const [task, queue] = useState<{ i: number; all: boolean } | null>(null);
  function update(i: number, patch: Partial<Reading>) {
    set((old) =>
      old.map((r, j) => (i === j ? { ...r, status: 'READY', ...patch } : r)),
    );
  }
  function start(all: boolean, selected = index) {
    if (task) return;
    const i = all ? 0 : selected;
    select(i);
    set((old) =>
      old.map((r, j) => ({
        ...r,
        status: j === i ? 'BUSY' : all ? 'READY' : r.status,
      })),
    );
    queue({ i, all });
  }
  function abort() {
    if (task) update(task.i, { status: 'READY' });
    queue(null);
  }
  useEffect(() => {
    if (!task) return;
    const { i, all } = task,
      next = all && i + 1 < sensors.length ? i + 1 : -1;
    const id = setTimeout(() => {
      set((old) =>
        old.map((r, j) =>
          j === i
            ? { ...r, status: result(i, r) }
            : j === next
              ? { ...r, status: 'BUSY' }
              : r,
        ),
      );
      if (next >= 0) select(next);
      queue(next < 0 ? null : { i: next, all });
    }, 700);
    return () => clearTimeout(id);
  }, [task]);
  const motion = rows[2].value;
  useEffect(() => {
    if (motion && task?.i !== 2) {
      const id = setTimeout(
        () =>
          set((old) => old.map((r, j) => (j === 2 ? { ...r, value: 0 } : r))),
        3000,
      );
      return () => clearTimeout(id);
    }
  }, [motion, task?.i]);
  function reset() {
    queue(null);
    set(sensors.map((_, i) => initial(i)));
    select(7);
  }
  return { reset, rows, index, select, task, start, abort, update };
}
export type Bench = ReturnType<typeof useBench>;
function Status({ value }: { value: string }) {
  return <b data-result={value}>{value}</b>;
}
export function Lab({ bench: b }: { bench: Bench }) {
  const { index: i, rows, task } = b,
    r = rows[i],
    [id, name, bus, label, unit, min, max, , principle] = sensors[i];
  const [text, write] = useState('Hello TroniX');
  const [history, record] = useState<number[]>([]);
  useEffect(() => record([]), [i]);
  useEffect(() => record((a) => [...a.slice(-49), r.value]), [i, r.value]);
  const change = (p: Partial<Reading>) => b.update(i, p);
  const slider = (second = false) => {
    const v = second ? r.second : r.value;
    return (
      <label>
        {second
          ? i === 6
            ? 'Humidity'
            : i === 9
              ? 'Temperature'
              : 'Threshold'
          : label}
        <output>
          {v}
          {second ? (i === 9 ? '°C' : '%') : unit}
        </output>
        <input
          type="range"
          aria-label={
            second
              ? i === 6
                ? 'Humidity'
                : i === 9
                  ? 'Temperature'
                  : 'Threshold'
              : label
          }
          min={second ? 0 : min}
          max={second ? (i === 9 ? 50 : 100) : max}
          value={v}
          onChange={(e) =>
            change({ [second ? 'second' : 'value']: +e.target.value })
          }
        />
      </label>
    );
  };
  return (
    <div>
      <fieldset disabled={!!task}>
        <select
          aria-label="Sensor"
          value={i}
          onChange={(e) => b.select(+e.target.value)}
        >
          {sensors.map(([port, n], j) => (
            <option key={n} value={j}>
              {port} / {n}
            </option>
          ))}
        </select>
        <div className="tx-note">{principle}</div>
        {(i === 3 || i === 4) && (
          <meter
            aria-label="Simulated moisture"
            min={0}
            max={100}
            value={r.value}
          />
        )}
        {i === 0 && (
          <div className="tx-note">
            At or above the threshold, this simulated check fails.
          </div>
        )}
        <div className="tx-output" role="status">
          <Status value={r.status} />
          {reading(i, r)}
        </div>
        {(i === 5 || i === 9) && (
          <svg
            viewBox="0 0 300 42"
            className="tx-plot"
            aria-label={i === 5 ? 'Sound waveform' : 'Pressure history'}
          >
            <polyline
              className={i === 5 ? 'tx-sound' : ''}
              fill="none"
              stroke="currentColor"
              points={
                i === 5
                  ? Array.from(
                      { length: 150 },
                      (_, k) =>
                        k * 2 +
                        ',' +
                        (21 +
                          Math.sin(k * 0.61) *
                            Math.cos(k * 0.21) *
                            r.value *
                            0.19),
                    ).join(' ')
                  : [
                      ...Array(50 - history.length).fill(history[0] ?? r.value),
                      ...history,
                    ]
                      .map((v, k) => k * 6 + ',' + (40 - (v - 850) * 0.15))
                      .join(' ')
              }
            />
          </svg>
        )}
        {i === 2 ? (
          <button onClick={() => change({ value: 1 })} disabled={!!r.value}>
            Trigger motion
          </button>
        ) : i === 10 ? (
          <>
            <button onClick={() => change({ value: +!r.value, message: '' })}>
              {r.value ? 'Disconnect' : 'Connect'}
            </button>
            <input
              aria-label="UART message"
              type="text"
              value={text}
              maxLength={48}
              onChange={(e) => write(e.target.value)}
            />
            <button
              disabled={!r.value || !text.trim()}
              onClick={() =>
                change({ message: r.fault ? 'Timeout' : 'ACK · ' + text })
              }
            >
              Send
            </button>
            <p>{r.message}</p>
          </>
        ) : (
          slider()
        )}
        {[0, 5, 6, 9].includes(i) && slider(true)}
        <label>
          <input
            type="checkbox"
            checked={r.fault}
            onChange={() => change({ fault: !r.fault, message: '' })}
          />{' '}
          Simulate fault
        </label>
        <button className="cx-primary" onClick={() => b.start(false)}>
          Start test
        </button>
        <button onClick={() => change(initial(i))}>Reset input</button>
      </fieldset>
      <p className="tx-note">
        {name} · {bus}
        <br />
        {id} / {ports[id][1]}
      </p>
    </div>
  );
}
export function Dashboard({
  bench: b,
  phone = false,
}: {
  bench: Bench;
  phone?: boolean;
}) {
  const [phase, advance] = useState(0);
  useEffect(() => {
    advance(0);
    if (!b.task) return;
    const interval = setInterval(() => advance((n) => Math.min(4, n + 1)), 135);
    return () => clearInterval(interval);
  }, [b.task]);
  const count = (status: string) =>
    b.rows.filter((r) => r.status === status).length;
  const pass = count('PASS'),
    fail = count('FAIL');
  return (
    <div
      className={phone ? 'cx-phone tx-panel' : 'tx-panel'}
      id={phone ? undefined : 'dashboard'}
    >
      <small>
        {phone
          ? 'TroniX / Sensor Tester · Controller connected'
          : 'Live readings / 11 modules'}{' '}
        · Simulated
      </small>
      <div className="cx-tabs">
        <button
          disabled={!!b.task}
          className="cx-primary"
          aria-pressed={!!b.task?.all}
          onClick={() => b.start(true)}
        >
          TEST ALL
        </button>
        <button disabled={!b.task} onClick={b.abort}>
          ABORT
        </button>
        {!phone && <button onClick={b.reset}>RESET</button>}
      </div>
      {phone && (
        <label className="tx-fault">
          <input
            type="checkbox"
            disabled={!!b.task}
            checked={b.rows[7].fault}
            onChange={(e) => b.update(7, { fault: e.target.checked })}
          />{' '}
          Simulate missing echo
        </label>
      )}
      <progress aria-label="Completed tests" max={11} value={pass + fail} />
      <div role="status">
        {b.task ? 'BUSY' : pass + fail === 11 ? 'COMPLETE' : 'READY'} · {pass}{' '}
        passed · {fail} failed
        {b.task && (
          <div>
            {sensors[b.task.i][1]} /{' '}
            {
              [
                'Test initiation',
                'Communication',
                'Acquisition',
                'Validation',
                'Result',
              ][phase]
            }
          </div>
        )}
      </div>
      <table>
        <thead>
          <tr>
            <th>Sensor</th>
            <th>Live</th>
            <th>Result</th>
            <th>Test</th>
          </tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => (
            <tr key={i} data-selected={b.index === i}>
              <td>
                <button
                  disabled={!!b.task}
                  aria-pressed={b.index === i}
                  onClick={() => b.select(i)}
                >
                  {sensors[i][1]}
                </button>
              </td>
              <td>{reading(i, r)}</td>
              <td>
                <Status value={r.status} />
              </td>
              <td>
                <button
                  disabled={!!b.task}
                  aria-label={'Test ' + sensors[i][1]}
                  onClick={() => b.start(false, i)}
                >
                  Test
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
