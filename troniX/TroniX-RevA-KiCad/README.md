# Aarvath TroniX • Rev A • engineering prototype

Open TroniX.kicad_pro in KiCad 10.0.8 or compatible. Keep both project libraries and table files beside it. This is a new Mega 2560 R3 shield design based on README(1).md sections 4.1–4.5. The photograph establishes the use case. It does not establish a netlist or module footprints.

## Scope and files

- 160 × 115 mm, nominal 1.6 mm FR4, four layers. Outer signal routing, L2 GND, L3 sensor 5 V. Request 1 oz copper for review. Trace minimum used 0.22 mm, design clearance 0.20 mm. Through vias 0.76 / 0.36 mm. Corner holes Ø3.3 mm inset 4 mm. No impedance requirement. Keep copper layer order.
- Fab-Review contains Gerbers and absolute metric Excellon PTH and NPTH. Check the stack, drill registration and mask in the fabricator viewer before ordering a prototype. Plots includes a layer PDF and the labelled connectivity schematic. The native PCB is authoritative for placement.
- BOM covers shield parts only. Supply the Mega, ESP32, sensors, servo, display, HC-05 breakout, piezo disc, optional Nano, harnesses, supports and regulated sources separately. Generic package envelopes are sizing targets. Choose part numbers and check supplier drawings before committing.
- TroniX-Board.step is a bare mechanical board. Board GLB carries KiCad surface detail. Assembly GLB and Preview show approximate part bodies added to that geometry. They omit external modules and the Mega and are for visualization only. Stock KiCad 3D libraries are not required. The custom footprints have no linked component STEP models.
- Checks includes the DRC, schematic parity, ERC, IPC test netlist and drill report. The schematic uses labelled pin blocks with passive terminals for most components. ERC cannot prove module direction, voltage compatibility, current limits, firmware or actual hardware behavior. Schematic and layout share design data. No board has been manufactured, electrically measured or fitted.

## Fit and orientation

Read from above with TroniX upright. Connections.csv gives each pad in mm from the top left, increasing right and down. J1–J7 are soldered underneath, extending down into the Mega, USB to left. J7 numbering begins at lower left then lower right and proceeds upward. The KiCad Arduino_Mega template supplied the grid. Test on your exact board. Allow for USB-B shell, barrel jack, ICSP and solder tails. Use raised mating headers, insulation and independent supports as necessary. Verify insertion depth and minimum free space using a 1:1 print and real parts. The four M3 supports belong to this shield. They do not align with Mega mounting holes.

All other horizontal headers read left to right. Short extra silk stroke marks pad 1. U1 notch faces the top sensor row. D1–3 cathode left. C2/C3 positive left. Q1/Q2 left to right source, gate, drain. Verify actual FET pinout. SW1–5 require continuity across each horizontal pair at rest and vertical closure on press. J24 and J25 require top access and adequate current ratings. No keyed connectors. Remap every cable to the destination labels, regardless of module header order.

## Port harnesses

| Port | Left to right | Destination |
|---|---|---|
| J8 / J9 | GND, 5V, AO, DO | MQ-2 / rain interface |
| J10 | GND, 5V, AO | Soil interface |
| J11 / J12 / J13 | GND, 5V, OUT | Sound digital / IR digital / PIR |
| J14 | GND, 5V, DATA | DHT11 with R8 pull-up |
| J15 | GND, 5V, TRIG, ECHO | HC-SR04 |
| J16 | GND, GPIO16 RX, GPIO17 TX | ESP32, independently USB powered |
| J17 | GND, 5V, RX, TX | HC-05 with onboard supply regulator and 3.3 V UART |
| J18 | GND, 5V, SCL, SDA | 5 V supply AND logic compatible OLED only |
| J19 | GND, 3V3, SCL, SDA | 3.3 V BMP280 I2C breakout |
| J20 | GND, servo 5V, PWM | Servo, D44 |
| J21 | RST, D11, D12, D13, RX, TX, 5V, GND | Classic 5 V Nano target, USB disconnected |
| J22 | A8, A9, D8, D9, D10, D5, D6, D7, D20, D21, sensor 5V, 3V3, GND | X1–X10 plus power, 5 V logic |
| J23 | GND, D26 via 1k | Low-current passive piezo disc, use tone firmware |
| J24 / J25 | GND, regulated +5 V | Sensor input / servo input |

## Power and validation gates

1. Inspect unsoldered board and continuity test first. Power domains share GND. Positive rails MEGA_5V, SENS_5V and SERVO_5V must remain separate. Check each for shorts. J24 feeds all 5 V sensor loads including MQ heater, Nano and expansion. J25 feeds servo alone. Size supplies against measured load and servo stall. No onboard fuse, polarity protection, overvoltage protection, power sequencing or hot-plug isolation. Use externally protected, current-limited bench supplies. Never apply VIN to either terminal.
2. Mega USB supplies U1 and high-side pull-ups. Mega 3V3 feeds BMP280, gates, low-side pull-ups and expansion. Keep the combined 3V3 load within 50 mA. ESP32 has its own USB supply. Prevent phantom powering via I/O. Make connections with sources off. Keep all linked boards powered together, hold outputs high impedance during transitions, check for injection current and add sequencing or isolation before unattended use. Confirm no rail comes up through another module.
3. Start without modules, check voltages and polarity at every port. Use current limits. Check controls with INPUT_PULLUP and verify three LED states. Prototype adds 330 ohm LED resistors. R1/R2 and R3/R4 divide Mega TX for ESP32 and HC-05 respectively. U1 buffers returning TX signals and PIR. Verify low/high levels and UART waveforms. Do not substitute a plain HC125 for HCT125 without checking thresholds.
4. Check low-speed I2C first, 100 kHz or lower. Q1/Q2 implement bidirectional translation. Verify low-VGS conduction of selected 2N7000 lot, both idle voltages and rise times with actual module pull-ups. Check combined pull-up current before fitting optional boards. X9/X10 share the 5 V side. Never apply 5 V logic to a 3.3 V-only expansion device. Use external translation as required. D50–53 serve sensors. Do not enable Mega hardware SPI or use ICSP with those modules connected.
5. Exercise one harness at a time. Confirm firmware maps pins as in Connections.csv. Nano ISP uses bit-banged lines, not Mega hardware SPI. Back up Nano contents before programming. Check servo noise and ground offset under load, analog reading stability, temperature rise, supply transients and reset behavior. Validate enclosure clearances and strain relief. Resolve issues before a production order.

## References

- Arduino Mega 2560 Rev3 pinout https://docs.arduino.cc/resources/pinouts/A000067-full-pinout.pdf
- TI SN74HCT125 https://www.ti.com/lit/ds/symlink/sn74hct125.pdf
- Nexperia AN10441 https://assets.nexperia.com/documents/application-note/AN10441.pdf
