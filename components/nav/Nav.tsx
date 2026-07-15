'use client';

import { useEffect, useState } from 'react';
import type { NavProps } from '@/types';
import styles from './Nav.module.css';
import { useReducedMotion } from '@/lib/scroll';

export default function Nav({ links, visible }: NavProps) {
  const reducedMotion = useReducedMotion();
  const [activeHash, setActiveHash] = useState('');

  // Handle intersection observer to determine active section
  useEffect(() => {
    // If not visible yet, don't bother setting active
    if (!visible) return;

    const observers: IntersectionObserver[] = [];
    
    // Create an observer for each section linked in the nav
    links.forEach(({ href }) => {
      const id = href.replace('#', '');
      const el = document.getElementById(id);
      
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveHash(href);
          }
        },
        // Trigger when the section takes up at least 30% of the screen or is in the middle
        { rootMargin: '-30% 0px -50% 0px' }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach(obs => obs.disconnect());
    };
  }, [links, visible]);

  // Ensure click updates active state immediately and prevents default if it's smooth scrolling
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setActiveHash(href);
    
    // Smooth scroll is handled by CSS, just need to update hash without jump if JS is enabled
    // Actually, letting native anchor link behavior happen is fine since HTML has scroll-behavior: smooth
  };

  const transitionStyle = reducedMotion ? {} : { transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease' };

  return (
    <nav
      className={`${styles.nav} ${visible ? styles.visible : styles.hidden}`}
      style={transitionStyle}
      aria-label="Main navigation"
    >
      <ul className={styles.pillList} role="list">
        {links.map(({ label, href }) => {
          const isActive = activeHash === href;
          return (
            <li key={href}>
              <a 
                href={href} 
                className={`${styles.pillLink} ${isActive ? styles.active : ''}`}
                onClick={(e) => handleClick(e, href)}
              >
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
