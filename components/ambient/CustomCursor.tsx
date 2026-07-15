'use client';

/**
 * CustomCursor — decorative custom cursor for desktop (pointer: fine) only.
 *
 * A hollow circle (14px, Logic Blue 40%) that follows the cursor with spring
 * physics. Expands to 44px with brighter border when hovering interactive
 * elements (a, button, [data-cursor="hover"]).
 *
 * Hidden on touch devices via CSS media query check.
 * Does not impede keyboard navigation — purely visual.
 */

import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const outerRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const mousePos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    // Only activate on devices with fine pointer (no touch)
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mediaQuery.matches) return;

    setIsVisible(true);

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest('a, button, [data-cursor="hover"], input, textarea, select, [role="button"]')
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    // Spring physics animation
    const damping = 25;
    const stiffness = 350;
    const mass = 0.3;

    const animate = () => {
      const dx = mousePos.current.x - currentPos.current.x;
      const dy = mousePos.current.y - currentPos.current.y;

      // Spring force
      const springForceX = stiffness * dx;
      const springForceY = stiffness * dy;

      // Damping force
      const dampingForceX = damping * velocity.current.x;
      const dampingForceY = damping * velocity.current.y;

      // Acceleration
      const ax = (springForceX - dampingForceX) / mass;
      const ay = (springForceY - dampingForceY) / mass;

      // Update velocity (using small timestep)
      const dt = 0.016; // ~60fps
      velocity.current.x += ax * dt;
      velocity.current.y += ay * dt;

      // Update position
      currentPos.current.x += velocity.current.x * dt;
      currentPos.current.y += velocity.current.y * dt;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate(${currentPos.current.x}px, ${currentPos.current.y}px)`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    // Initialize position
    currentPos.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    mousePos.current = { ...currentPos.current };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseover', handleMouseOver);
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.documentElement.addEventListener('mouseenter', handleMouseEnter);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnter);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (!isVisible) return null;

  const size = isHovering ? 44 : 14;
  const borderOpacity = isHovering ? 0.9 : 0.4;

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: `${size}px`,
        height: `${size}px`,
        marginLeft: `${-size / 2}px`,
        marginTop: `${-size / 2}px`,
        borderRadius: '50%',
        border: `1.5px solid rgba(59, 130, 246, ${borderOpacity})`,
        backgroundColor: 'transparent',
        pointerEvents: 'none',
        zIndex: 9999,
        transition: 'width 0.2s ease, height 0.2s ease, margin 0.2s ease, border-color 0.2s ease',
        mixBlendMode: 'screen',
      }}
    />
  );
}
