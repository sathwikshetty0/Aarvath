import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { FocusCardData } from '@/types';
import styles from './FocusCard.module.css';

interface FocusCardProps {
  card: FocusCardData;
  index: number;
}

export default function FocusCard({ card, index }: FocusCardProps) {
  const formattedIndex = `0${index + 1}`;

  return (
    <article
      className={styles.card}
      tabIndex={card.href ? undefined : 0}
      role="group"
      aria-label={`${card.title} — ${card.status}`}
    >
      <div className={styles.imageWrapper}>
        <Image 
          src={card.visual} 
          alt="" 
          fill 
          className={styles.image} 
          sizes="(max-width: 768px) 288px, 320px"
        />
        <div className={styles.gradientOverlay} />
      </div>

      <div className={styles.content}>
        <span
          className={styles.statusTag}
          aria-label={`Status: ${card.status}`}
        >
          {card.status}
        </span>
        
        <div className={styles.titleWrapper}>
          <span className={styles.index}>{formattedIndex}{card.category && " / " + card.category.toUpperCase()}</span>
          <h3 className={styles.title}>{card.href ? (
            <a className={styles.link} href={card.href} aria-label={`Explore ${card.title}`}>{card.title}<ArrowUpRight className={styles.linkIcon} aria-hidden="true" strokeWidth={1.6} /></a>
          ) : card.title}</h3>
          {card.description && <p className={styles.description}>{card.description}</p>}
        </div>
      </div>
    </article>
  );
}
