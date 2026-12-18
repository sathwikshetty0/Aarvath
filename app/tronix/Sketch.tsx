import { useState, useEffect } from 'react';

const examples = [
  [
    'PASS LED',
    'D1',
    `const int PASS_LED = 2;
void setup() {
  pinMode(PASS_LED, OUTPUT);
}
void loop() {
  digitalWrite(PASS_LED, HIGH);
  delay(1000);
  digitalWrite(PASS_LED, LOW);
  delay(1000);
}`,
  ],
  [
    'Ultrasonic',
    'J15',
    `void setup() {
  Serial.begin(9600);
  pinMode(40, OUTPUT);
  pinMode(42, INPUT);
}
void loop() {
  digitalWrite(40, HIGH);
  delayMicroseconds(10);
  digitalWrite(40, LOW);
  long echo = pulseIn(42, HIGH, 30000);
  Serial.println(echo * 0.01715);
  delay(200);
}`,
  ],
  [
    'Servo sweep',
    'J20',
    `#include <Servo.h>
Servo motor;
void setup() {
  motor.attach(44);
}
void loop() {
  motor.write(0);
  delay(1000);
  motor.write(180);
  delay(1000);
}`,
  ],
  [
    'DHT11',
    'J14',
    `#include <DHT.h>
DHT dht(46, DHT11);
void setup() {
  dht.begin();
  Serial.begin(9600);
}
void loop() {
  Serial.println(dht.readTemperature());
  Serial.println(dht.readHumidity());
  delay(2000);
}`,
  ],
  [
    'Button input',
    'SW3',
    `void setup() {
  pinMode(34, INPUT_PULLUP);
  pinMode(2, OUTPUT);
}
void loop() {
  bool ok = digitalRead(34) == LOW;
  digitalWrite(2, ok);
  delay(100);
}`,
  ],
  [
    'Serial communication',
    'J16',
    `void setup() {
  Serial2.begin(9600);
}
void loop() {
  Serial2.println("TroniX");
  delay(1000);
}`,
  ],
];
export default function Sketch() {
  const [example, pick] = useState(0),
    [line, setLine] = useState(-1),
    [playing, play] = useState(false),
    [copy, copied] = useState('Copy code'),
    [pressed, press] = useState(false);
  const [, port, code] = examples[example],
    lines = code.split('\n'),
    first = lines.indexOf('void loop() {') + 1;
  const on =
    (example === 0 && line >= first && line < first + 2) ||
    (example === 4 && pressed && line >= first);
  const output = [
    on ? 'D1 · HIGH' : 'D1 · LOW',
    '32.0 cm',
    line >= first + 2 ? '180°' : '0°',
    '28°C / 70%',
    pressed ? 'OK · LOW' : 'OK · HIGH',
    'Serial2 → TroniX',
  ][example];
  function reset() {
    play(false);
    setLine(-1);
    press(false);
    copied('Copy code');
  }
  const length = lines.length,
    instruction = lines[line];
  useEffect(() => {
    if (!playing) return;
    const wait = Number(instruction?.match(/delay\((\d+)\)/)?.[1]) || 280;
    const timer = setTimeout(
      () => setLine(line + 1 >= length - 1 ? first : line + 1),
      wait,
    );
    return () => clearTimeout(timer);
  }, [playing, line, first, length, instruction]);
  return (
    <div
      data-led={on ? 'PASS' : 'READY'}
      data-ref={port}
      data-step={line}
      data-angle={output}
    >
      <small>10 / Predefined simulation</small>
      <h2>From code to circuit.</h2>
      <select
        aria-label="Sketch"
        value={example}
        onChange={(e) => {
          reset();
          pick(+e.target.value);
        }}
      >
        {examples.map(([name], i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
      <pre>
        {lines.map((row, i) => (
          <span key={i} className={i === line ? 'active' : ''}>
            {row
              .split(
                /(void|const|int|HIGH|LOW|OUTPUT|delay|digitalWrite|pinMode|Serial2?)/g,
              )
              .map((w, j) => (j % 2 ? <em key={j}>{w}</em> : w))}
          </span>
        ))}
      </pre>
      <button
        className="tx-primary"
        disabled={playing}
        onClick={() => {
          if (line < 0) setLine(0);
          play(true);
        }}
      >
        Run
      </button>
      <button disabled={!playing} onClick={() => play(false)}>
        Pause
      </button>
      <button onClick={reset}>Reset</button>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            copied('Copied');
          } catch {
            copied('Select code to copy');
            const range = document.createRange();
            range.selectNodeContents(document.querySelector('#code pre')!);
            window.getSelection()?.removeAllRanges();
            window.getSelection()?.addRange(range);
          }
        }}
      >
        {copy}
      </button>
      {example === 4 && (
        <button aria-pressed={pressed} onClick={() => press(!pressed)}>
          OK switch
        </button>
      )}
      <p className="tx-note">
        {port} / {line >= first ? output : 'Waiting for loop'} · Simulated
        execution
      </p>
    </div>
  );
}
