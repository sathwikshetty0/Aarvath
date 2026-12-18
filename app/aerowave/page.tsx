import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Experience from './Experience';
import manthan from '@/aerowave/achievement2.png';
import grant from '@/aerowave/achievement5.png';
import times from '@/aerowave/achievement3.png';
import prajavani from '@/aerowave/achievement4.png';
import support from '@/aerowave/rto_support.png';
import s from './page.module.css';

import PageSchema from '@/components/PageSchema';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('aerowave');

const milestones = [
  ['FKCCI Manthan 2024', 'Runner-up', manthan],
  ['MSME Hackathon 4.0', '₹15 lakh grant', grant],
  ['The Times of India', 'Press coverage', times],
  ['Prajavani', 'Kannada press coverage', prajavani],
  ['Regional Transport Office', 'Letter of support', support],
] as const;

export default function AeroWave() {
  return (
    <main className={s.page}>
        <PageSchema page="aerowave" />
      <Experience />
      <div className={s.after}>
        <section id="overview">
          <small>08 / Product overview</small>
          <h2>Awareness through touch.</h2>
          <p>
            AeroWave is a smart motorcycle helmet prototype for deaf and
            hard-of-hearing riders. A microphone array picks up road sounds.
            Embedded AI identifies the sound and estimates where it came from. A
            vibration on the corresponding side of the helmet gives the rider a
            cue to look in that direction.
          </p>
          <p>
            Our aim is to make more of the surrounding traffic perceptible
            without asking riders to look down at a screen.
          </p>
        </section>
        <section id="recognition">
          <small>Recognition</small>
          <h2>Project milestones</h2>
          <div className={s.award}>
            <h3>ELEVATE 2026</h3>
            <strong>₹36 lakh grant</strong>
          </div>
          {milestones.map(([name, detail, photo]) => (
            <a className={s.row} key={name} href={photo.src}>
              <Image src={photo} alt="" className={s.preview} />
              <strong>{name}</strong>
              <span>{detail}</span> <ArrowUpRight size="1em" aria-hidden="true" />
            </a>
          ))}
          <p>
            The Regional Transport Office has offered support for validation.
            This letter does not certify the helmet.
          </p>
        </section>
        <section id="contact">
          <small>Contact</small>
          <h2>Work with AeroWave</h2>
          <p>
            For research, testing or partnerships, contact Sathwik Shetty N at
            Sahyadri College, Mangaluru.
          </p>
          <a href="mailto:sathwikshettyn0@gmail.com">
            sathwikshettyn0@gmail.com <ArrowUpRight size="1em" aria-hidden="true" />
          </a>
          <footer>
            <a href="/#coming-soon">← All projects</a>
          </footer>
        </section>
      </div>
    </main>
  );
}
