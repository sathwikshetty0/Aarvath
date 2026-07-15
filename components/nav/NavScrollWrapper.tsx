'use client';

import { useState, useEffect } from 'react';
import Nav from './Nav';

interface NavScrollWrapperProps {
  links: { label: string; href: string }[];
}

export default function NavScrollWrapper({ links }: NavScrollWrapperProps) {
  const [navVisible, setNavVisible] = useState(false);

  useEffect(() => {
    // Show nav when scrolled past 70% of viewport height
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const threshold = window.innerHeight * 0.7;
      
      setNavVisible(scrollPosition > threshold);
    };

    // Initial check
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return <Nav links={links} visible={navVisible} />;
}
