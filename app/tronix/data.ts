// TroniX Rev A. Pin names follow the harness order in Connections.csv.
export const sensors = [
  [
    'J8',
    'MQ-2',
    'Analog · digital',
    'Relative gas level',
    '%',
    0,
    100,
    37,
    'The sensing element changes resistance. Compare the ADC reading with a trip point. These values are uncalibrated.',
  ],
  [
    'J12',
    'IR obstacle',
    'Digital',
    'Object distance',
    'cm',
    1,
    60,
    12,
    'A nearby object reflects infrared light back to the receiver. The simulated detector switches below 15 cm.',
  ],
  [
    'J13',
    'PIR motion',
    'Buffered digital',
    'Motion',
    '',
    0,
    1,
    0,
    'A change in infrared energy triggers a three-second pulse through U1 to D52.',
  ],
  [
    'J9',
    'Rain',
    'Analog · digital',
    'Wetness',
    '%',
    0,
    100,
    30,
    'Water bridges the sensing tracks. More water lowers the simulated analog reading.',
  ],
  [
    'J10',
    'Soil moisture',
    'Analog',
    'Moisture',
    '%',
    0,
    100,
    45,
    'The probe responds to water in soil. The simulated voltage falls as moisture increases.',
  ],
  [
    'J11',
    'Sound',
    'Digital',
    'Intensity',
    '%',
    0,
    100,
    55,
    'A comparator switches the digital output when sound crosses the selected threshold.',
  ],
  [
    'J14',
    'DHT11',
    'Single wire',
    'Temperature',
    '°C',
    0,
    50,
    28,
    'The sensor transmits a digital frame containing temperature and relative humidity.',
  ],
  [
    'J15',
    'HC-SR04',
    'Digital timing',
    'Distance',
    'cm',
    2,
    200,
    32,
    'A trigger starts an ultrasonic burst. Echo duration measures the round trip to the target.',
  ],
  [
    'J20',
    'Servo',
    'PWM',
    'Angle',
    '°',
    0,
    180,
    90,
    'The control pulse sets a target angle. The motor uses a separate supply through J25.',
  ],
  [
    'J19',
    'BMP280',
    'I²C · 3.3 V',
    'Pressure',
    'hPa',
    850,
    1100,
    1010,
    'A pressure-sensitive membrane feeds a digital converter. Q1 and Q2 translate the I²C levels.',
  ],
  [
    'J17',
    'HC-05',
    'UART',
    'Link',
    '',
    0,
    1,
    1,
    'The Bluetooth module relays serial messages through the Mega UART on D18 and D19.',
  ],
] as const;
export const ports: Record<string, string[]> = {
  J1: ['Mega power', 'NC · NC · NC · 3V3 · MEGA_5V · GND · GND · NC'],
  J2: [
    'Mega digital high',
    'NC · NC · NC · GND · NC · NC · NC · D10 · D9 · D8',
  ],
  J3: ['Mega analog low', 'A0 · NC · A2 · A3 · NC · NC · NC · NC'],
  J4: ['Mega digital low', 'D7 · D6 · D5 · D4 · D3 · D2 · NC · NC'],
  J5: ['Mega analog high', 'A8 · A9 · NC × 6'],
  J6: ['Serial and I²C', 'D14–D21'],
  J7: [
    'Mega extended I/O',
    'GND GND D52 D53 D50 D51 D48 NC D46 NC D44 NC D42 NC D40 NC D38 NC D36 NC D34 NC D32 NC D30 NC D28 NC D26 D27 D24 NC D22 NC MEGA_5V MEGA_5V',
  ],
  J8: ['MQ-2', 'GND · 5V · AO A0 · DO D50'],
  J9: ['Rain', 'GND · 5V · AO A2 · DO D53'],
  J10: ['Soil moisture', 'GND · 5V · AO A3'],
  J11: ['Sound', 'GND · 5V · OUT D51'],
  J12: ['IR obstacle', 'GND · 5V · OUT D48'],
  J13: ['PIR motion', 'GND · 5V · PIR_OUT → U1 → D52'],
  J14: ['DHT11', 'GND · 5V · DATA D46'],
  J15: ['HC-SR04', 'GND · 5V · TRIG D40 · ECHO D42'],
  J16: [
    'ESP32 dashboard',
    'GND · ESP_RX GPIO16 · ESP_TX GPIO17',
    'Serial2 uses Mega D16 and D17. The ESP32 has independent USB power.',
  ],
  J17: ['HC-05', 'GND · 5V · BT_RX · BT_TX'],
  J18: [
    'OLED interface',
    'GND · 5V · SCL D21 · SDA D20',
    'Local interface on the 5 V side of the I²C bus.',
  ],
  J19: ['BMP280', 'GND · 3V3 · SCL_L · SDA_L'],
  J20: ['Servo', 'GND · SERVO_5V · PWM D44'],
  J21: [
    'Nano · Y1–Y8',
    'RST D22 · D24 · D27 · D28 · RX D14 · TX D15 · 5V · GND',
    'Classic Nano testing, UART and software SPI for ISP programming.',
  ],
  J22: [
    'Expansion · X1–X10',
    'A8 A9 D8 D9 D10 D5 D6 D7 D20 D21 · 5V · 3V3 · GND',
    'Analog, digital and I²C expansion with shared ground.',
  ],
  J23: ['Piezo', 'GND · D26 via 1 kΩ', 'Passive sound feedback.'],
  J24: ['Sensor supply', 'GND · SENS_5V'],
  J25: ['Servo supply', 'GND · SERVO_5V'],
  U1: [
    'Logic buffer',
    'SN74HCT125N · D17 / D19 / D52',
    'Buffers incoming serial and motion signals.',
  ],
  Q1: [
    'I²C translation',
    '2N7000 · SCL_L / 3V3 / D21',
    'Q1 and Q2 bridge the 5 V and 3.3 V domains.',
  ],
  Q2: [
    'I2C translation',
    '2N7000 / SDA_L / 3V3 / D20',
    'Bidirectional data translation for the BMP280.',
  ],
  D1: ['PASS', 'D2 via R13'],
  D2: ['FAIL', 'D3 via R14'],
  D3: ['BUSY', 'D4 via R15'],
  SW1: ['Up', 'D30 · GND'],
  SW2: ['Down', 'D32 · GND'],
  SW3: ['OK', 'D34 · GND'],
  SW4: ['Back', 'D36 · GND'],
  SW5: ['Test all', 'D38 · GND'],
};
export const anchors = [
  'J8',
  'J11',
  'J15',
  'J16',
  'J19',
  'U1',
  'D1',
  'SW3',
  'J21',
  'J22',
  'J24',
];
export const leaders = [
  ['J8', 'Sensor inputs'],
  ['U1', 'Logic buffer'],
  ['D3', 'Status LEDs'],
  ['SW3', 'Navigation'],
  ['J22', 'Expansion'],
  ['J7', 'Mega headers'],
];
export const layers = ['All', 'Front', 'Ground', 'Power', 'Back'];
export const stages = [
  'Power on',
  'Modules',
  'Platform',
  'Assembly',
  'Copper',
  'Signal',
  'Explore',
  'Lab',
  'Dashboard',
  'Code',
  'Specs',
  'Finale',
];
export const specs = [
  ['Revision', 'A · Engineering prototype'],
  ['Architecture', 'Arduino Mega 2560 shield'],
  ['Wireless', 'External ESP32 · UART'],
  ['Board', '160 × 115 × 1.6 mm nominal'],
  ['Stack', '4 layers · FR4'],
  ['Layout', '64 footprints · 57 active nets'],
  ['Routing', '447 tracks and vias'],
  ['Tests', '11 external modules'],
  ['Expansion', 'X1–X10 · Nano Y1–Y8'],
  ['Local controls', 'OLED port · 5 tactile switches'],
  ['Indicators', 'PASS / FAIL / BUSY'],
  ['Power', 'Separate sensor and servo inputs'],
];
export const docs = [
  [
    'Getting started',
    'Choose a module in the virtual lab and start a test. Adjust the input, then switch on a fault and repeat to compare the result. Reset restores the example values.',
    '#lab',
  ],
  [
    'Hardware overview',
    'Rev A is a shield. The Mega mates below J1–J7. Sensors, display, ESP32 and other external modules connect separately. The 3D part bodies represent approximate envelopes.',
    '#explore',
  ],
  [
    'Sensor connections',
    'Select a connector to read its pin order, starting with pad 1. The ESP32 uses J16. The BMP280 uses the translated I²C bus at J19.',
    '#specs',
  ],
  [
    'Experiment examples',
    'Run the PASS LED sketch and watch D1. Pause on a HIGH or LOW instruction to inspect the corresponding output. The sketches illustrate firmware behavior in the browser.',
    '#code',
  ],
  [
    'Technical specifications',
    'Outer copper layers carry signals. The internal planes distribute ground and sensor power. The design has not been manufactured, fitted or electrically verified.',
    '#copper',
  ],
  [
    'User documentation',
    'The local controls are Up, Down, OK, Back and Test All. In the dashboard, TEST ALL runs the eleven examples in order. ABORT preserves completed results and releases the active test.',
    '#dashboard',
  ],
];
export type Reading = {
  value: number;
  second: number;
  fault: boolean;
  status: string;
  message: string;
};
export function initial(i: number): Reading {
  return {
    value: sensors[i][7],
    second: i === 6 ? 70 : i === 9 ? 24 : 65,
    fault: false,
    status: 'READY',
    message: '',
  };
}
export function reading(i: number, r: Reading) {
  const { value: v, second: s } = r;
  if (r.fault) return 'No response';
  const adc = Math.round((1023 * v) / 100);
  return [
    `A:${adc} · ${v >= s ? 'ALERT' : 'CLEAR'}`,
    v < 15 ? 'LOW · Detected' : 'HIGH · Clear',
    v ? 'Motion' : 'No motion',
    `A:${1023 - adc} · ${v > 50 ? 'LOW · Wet' : 'HIGH · Dry'}`,
    `A:${1023 - adc} · ${v > 50 ? 'Wet' : 'Dry'}`,
    v >= s ? 'HIGH' : 'LOW',
    `${v}°C / ${s}%`,
    v + ' cm',
    v + '°',
    v + ' hPa / ' + s + '°C',
    v ? 'Connected' : 'Offline',
  ][i];
}
export function result(i: number, r: Reading) {
  return r.fault || (i === 10 && !r.value) || (i === 0 && r.value >= r.second)
    ? 'FAIL'
    : 'PASS';
}
