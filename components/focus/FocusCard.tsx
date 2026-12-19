import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { FocusCardData } from '@/types';
import styles from './FocusCard.module.css';

interface FocusCardProps {
  card: FocusCardData;
  index: number;
}

export default function FocusCard({ card, index }: FocusCardProps) {
  const description = [card.category, card.description].filter(Boolean).join('. ');
  const descriptionId = description ? `focus-${card.id}-description` : undefined;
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
          sizes="(max-width: 767px) 256px, 320px"
        />
      </div>
      <span className={styles.statusTag}>{card.status}</span>
      <div className={styles.caption}>
        <span className={styles.index}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <h3 className={styles.title}>
          {card.href ? (
            <a
              className={styles.link}
              href={card.href}
              aria-label={`Explore ${card.title}`}
              aria-describedby={descriptionId}
            >
              {card.title}
              <ArrowUpRight
                className={styles.linkIcon}
                aria-hidden="true"
                strokeWidth={1.6}
              />
            </a>
          ) : (
            card.title
          )}
        </h3>
        {description && <span id={descriptionId} hidden>{description}</span>}
      </div>
    </article>
  );
}
