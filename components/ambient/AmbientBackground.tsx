/**
 * AmbientBackground — purely decorative CSS-animated SVG layer.
 *
 * Implements Requirement 9.1 (CSS/SVG ambient effect), 9.4 (≤50KB JS budget
 * — this component contributes zero JS to animation; everything is CSS), and
 * 9.5 (disabled under prefers-reduced-motion via CSS + display:none).
 *
 * Technique:
 *   - Faint particle dots drift upward with opacity fade via @keyframes particleDrift
 *   - Sparse circuit-line paths draw in/out via stroke-dashoffset @keyframes linePulse
 *   - Small node circles pulse via @keyframes nodeGlow
 *
 * All timings are long (8–25s) so the effect reads as atmospheric, not distracting.
 * Opacity values are intentionally low (max 0.35–0.5) to keep it subtle.
 */

import styles from './AmbientBackground.module.css';

export default function AmbientBackground() {
  return (
    <div
      className={styles.ambient}
      aria-hidden="true"
      role="presentation"
    >
      <svg
        className={styles.svg}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* ── Circuit lines — stroke-dashoffset draw-in animation ───────── */}
        {/* Line 1: diagonal cross-hatch, upper-left quadrant */}
        <path
          className={`${styles.line} ${styles.l1}`}
          d="M 80 200 L 200 200 L 200 320 L 340 320"
          stroke="hsl(175, 70%, 52%)"
          strokeWidth="0.8"
          strokeOpacity="0.35"
          fill="none"
          strokeDasharray="320"
          strokeDashoffset="320"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Line 2: lower-right quadrant step-path */}
        <path
          className={`${styles.line} ${styles.l2}`}
          d="M 1100 600 L 1240 600 L 1240 720 L 1380 720"
          stroke="hsl(175, 70%, 52%)"
          strokeWidth="0.8"
          strokeOpacity="0.3"
          fill="none"
          strokeDasharray="320"
          strokeDashoffset="320"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Line 3: mid-screen horizontal trace */}
        <path
          className={`${styles.line} ${styles.l3}`}
          d="M 540 450 L 680 450 L 680 530 L 820 530 L 820 450 L 960 450"
          stroke="hsl(38, 90%, 60%)"
          strokeWidth="0.6"
          strokeOpacity="0.18"
          fill="none"
          strokeDasharray="320"
          strokeDashoffset="320"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* ── Node junction circles ─────────────────────────────────────── */}
        <circle
          className={`${styles.node} ${styles.n1}`}
          cx="200"
          cy="200"
          r="3"
          fill="hsl(175, 70%, 52%)"
          fillOpacity="0.4"
        />
        <circle
          className={`${styles.node} ${styles.n2}`}
          cx="1240"
          cy="600"
          r="3"
          fill="hsl(175, 70%, 52%)"
          fillOpacity="0.35"
        />
        <circle
          className={`${styles.node} ${styles.n3}`}
          cx="680"
          cy="450"
          r="2.5"
          fill="hsl(38, 90%, 60%)"
          fillOpacity="0.3"
        />

        {/* ── Particle dots — vertical drift animation ──────────────────── */}
        {/* Distributed across the viewport, intentionally sparse */}
        <circle
          className={`${styles.particle} ${styles.p1}`}
          cx="120"
          cy="780"
          r="1.5"
          fill="hsl(175, 70%, 52%)"
          fillOpacity="0.5"
        />
        <circle
          className={`${styles.particle} ${styles.p2}`}
          cx="380"
          cy="650"
          r="1"
          fill="hsl(175, 70%, 52%)"
          fillOpacity="0.4"
        />
        <circle
          className={`${styles.particle} ${styles.p3}`}
          cx="720"
          cy="820"
          r="1.5"
          fill="hsl(210, 15%, 92%)"
          fillOpacity="0.2"
        />
        <circle
          className={`${styles.particle} ${styles.p4}`}
          cx="960"
          cy="700"
          r="1"
          fill="hsl(175, 70%, 52%)"
          fillOpacity="0.35"
        />
        <circle
          className={`${styles.particle} ${styles.p5}`}
          cx="1200"
          cy="760"
          r="1.5"
          fill="hsl(38, 90%, 60%)"
          fillOpacity="0.3"
        />
        <circle
          className={`${styles.particle} ${styles.p6}`}
          cx="280"
          cy="400"
          r="1"
          fill="hsl(175, 70%, 52%)"
          fillOpacity="0.3"
        />
        <circle
          className={`${styles.particle} ${styles.p7}`}
          cx="1050"
          cy="350"
          r="1.5"
          fill="hsl(210, 15%, 92%)"
          fillOpacity="0.15"
        />
        <circle
          className={`${styles.particle} ${styles.p8}`}
          cx="580"
          cy="550"
          r="1"
          fill="hsl(38, 90%, 60%)"
          fillOpacity="0.25"
        />
      </svg>
    </div>
  );
}
