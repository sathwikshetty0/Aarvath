import { useId } from 'react';
function Box({
  x,
  y,
  w,
  h,
  text,
  warn = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  warn?: boolean;
}) {
  const color = warn ? '#ffac43' : '#99d9df';
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="none"
        stroke={color}
        strokeWidth="2"
      />
      <rect
        x={x}
        y={y - 24}
        width={text.length * 10 + 14}
        height="24"
        fill={color}
      />
      <text x={x + 6} y={y - 6} fontSize="16" fontFamily="monospace">
        {text}
      </text>
    </g>
  );
}
export default function Road({
  frame = 0,
  ai = false,
  mask = true,
  focus = -1,
}: {
  frame?: number;
  ai?: boolean;
  mask?: boolean;
  focus?: number;
}) {
  const id = useId().replace(/:/g, '');
  const riders = focus === 6 ? 3 : 1;
  return (
    <svg
      viewBox="0 0 1000 560"
      role="img"
      aria-label="Simulated Bengaluru junction with a scooter, car and auto-rickshaw"
    >
      <defs>
        {[
          ['#466484', '#f9c991'],
          ['#514f51', '#20262e'],
          ['#e8edf0', '#707987'],
        ].map(([a, b], i) => (
          <linearGradient key={a} id={id + i} x2="0" y2="1">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>
      <rect width="1000" height="340" fill={'url(#' + id + '0)'} />
      <circle cx="440" cy="239" r="37" fill="#ffe6ae" />
      {[1, -1].map((s) => (
        <g key={s} transform={s === 1 ? '' : 'translate(1000) scale(-1 1)'}>
          {Array.from({ length: 13 }, (_, i) => (
            <g
              key={i}
              transform={
                'translate(' +
                (403 - i * 36) +
                ' 300) scale(' +
                (i + 1) * 0.13 +
                ')'
              }
            >
              <rect
                x="-80"
                y={-130 - (i % 4) * 30}
                width="105"
                height="240"
                fill={['#64616a', '#3e4856', '#786960'][i % 3]}
              />
              {[0, 1, 2].map((j) => (
                <path
                  key={j}
                  d={'M-80 ' + (-115 + j * 35) + 'h91'}
                  stroke={j === 1 ? '#dfb277' : '#28313f'}
                  strokeWidth="16"
                />
              ))}
              <path
                d="M20 0V-150Q20 -170 68 -170"
                stroke="#262a33"
                fill="none"
                strokeWidth="3"
              />
              <rect x="48" y="-170" width="20" height="4" fill="#ffd794" />
              <circle cx="4" cy="-50" r="32" fill="#263a36" />
              <circle cx="-28" cy="-69" r="38" fill="#30423c" />
            </g>
          ))}
        </g>
      ))}
      <path d="M0 305L500 282L1000 305V560H0" fill={'url(#' + id + '1)'} />
      {[0, 280, 720, 1000].map((x) => (
        <path
          key={x}
          d={'M500 282L' + (x * 1.5 - 250) + ' 560'}
          stroke="#beb8ab"
          strokeWidth="5"
          strokeDasharray="30 22"
          strokeDashoffset={frame * 130}
        />
      ))}
      <path d="M120 369H870" stroke="#ddd5bc" strokeWidth="6" />
      <path
        d="M845 320V123H649"
        stroke="#26313c"
        strokeWidth="10"
        fill="none"
      />
      <rect x="627" y="109" width="43" height="104" rx="8" fill="#141722" />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx="648"
          cy={130 + i * 30}
          r="12"
          fill={i ? '#383737' : '#ff4531'}
        />
      ))}
      <rect x="704" y="132" width="116" height="36" fill="#136056" />
      <text x="715" y="156" fill="white" fontSize="17">
        ಬೆಂಗಳೂರು ↑
      </text>
      <g transform={'translate(' + (158 + frame * 42) + ' 267)'}>
        <rect width="116" height="117" rx="22" fill="#efb038" />
        <rect x="9" y="14" width="98" height="53" rx="8" fill="#222731" />
        <path d="M0 65H116V120H0" fill="#136755" />
        <rect x="40" y="91" width="36" height="14" fill="#ffc440" />
        {[4, 92].map((x) => (
          <rect key={x} x={x} y="112" width="19" height="22" fill="#101114" />
        ))}
      </g>
      <g
        transform={
          'translate(' +
          (373 + frame * 55) +
          ' ' +
          (350 - frame * 25) +
          ') scale(' +
          (1 - frame * 0.22) +
          ')'
        }
      >
        <rect x="-104" y="19" width="208" height="78" rx="12" fill="#11141b" />
        <path
          d="M-112 71V-6L-84 -70Q0 -90 84 -70L112 -6V71Q0 88 -112 71"
          fill={'url(#' + id + '2)'}
        />
        <path d="M-93 -15L-73 -61Q0 -72 73 -61L93 -15" fill="#232e3a" />
        {[-108, 55].map((x) => (
          <rect key={x} x={x} width="53" height="17" rx="5" fill="#ff4337" />
        ))}
        <rect x="-49" y="29" width="98" height="22" fill="#eee" />
        <text x="-44" y="45" fontSize="15">
          {mask ? '•• •• ••••' : 'KA XX 00XX'}
        </text>
        {ai && (
          <>
            <Box x={-118} y={-86} w={236} h={188} text="CAR 96%" />
            <Box x={-51} y={27} w={102} h={26} text="KA •• XXXX" />
          </>
        )}
      </g>
      <g
        transform={
          'translate(' +
          (654 - frame * 65) +
          ' ' +
          (453 - frame * 72) +
          ') scale(' +
          (1 - frame * 0.26) +
          ')'
        }
      >
        <rect x="-16" y="-30" width="32" height="71" rx="13" fill="#111" />
        {Array.from({ length: riders }, (_, i) => (
          <g key={i} transform={'translate(' + i * 28 + ' ' + i * 9 + ')'}>
            <path
              d="M-66 -9L-49 -123Q0 -151 49 -123L66 -9"
              fill={i ? '#335b7b' : '#bb643c'}
            />
            <circle cy="-161" r="29" fill="#aa704e" />
            <path
              d="M-30 -155Q-39 -200 0 -195Q35 -194 30 -156L-17 -141"
              fill="#191c25"
            />
            {mask && (
              <rect
                x="-31"
                y="-192"
                width="63"
                height="59"
                rx="14"
                fill="#47474a"
              />
            )}
          </g>
        ))}
        <path d="M-46 5L-57 -73H57L46 5Z" fill="#202630" />
        <rect x="-37" y="-60" width="74" height="18" rx="9" fill="#ff362b" />
        <rect x="-29" y="-32" width="58" height="22" fill="#aaa" />
        {ai && (
          <>
            <Box x={-76} y={-207} w={152} h={259} text="RIDER 94%" warn />
            <Box x={-36} y={-196} w={72} h={66} text="HELMET ? 81%" warn />
          </>
        )}
      </g>
      {ai && <Box x={620} y={104} w={58} h={114} text="RED 98%" />}
      {focus === 2 && (
        <path
          d="M648 215L590 372H845"
          fill="none"
          stroke="orange"
          strokeDasharray="8"
          strokeWidth="4"
        />
      )}
      {(focus === 7 || focus === 8) && (
        <path
          d={
            focus === 7
              ? 'M510 326V500l-30 -40m30 40l30 -40'
              : 'M364 450L620 328l-54 -4m54 4l-30 44'
          }
          stroke="orange"
          strokeWidth="7"
          fill="none"
        />
      )}
      {focus === 9 && (
        <g stroke="#99d9df" fill="none" strokeWidth="4">
          {[40, 80, 120].map((r) => (
            <circle key={r} cx="500" cy="305" r={r} />
          ))}
        </g>
      )}
      <text x="26" y="537" fill="white" fontSize="18" fontFamily="monospace">
        SIMULATION / 12.97° N 77.59° E / 08:42:{14 + Math.floor(frame * 4)} IST
      </text>
    </svg>
  );
}
