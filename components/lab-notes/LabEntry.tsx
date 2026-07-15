import type { LabEntry as LabEntryType } from '@/types';
import styles from './LabEntry.module.css';

interface LabEntryProps {
  entry: LabEntryType;
}

function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  
  // Format as "DD MON YYYY" (e.g. "15 NOV 2024")
  const dayStr = date.getUTCDate().toString().padStart(2, '0');
  const monthStr = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase();
  const yearStr = date.getUTCFullYear();
  
  return `${dayStr} ${monthStr} ${yearStr}`;
}

export default function LabEntry({ entry }: LabEntryProps) {
  const { date, title, body } = entry;

  return (
    <article className={styles.entry}>
      <div className={styles.header}>
        <time className={styles.date} dateTime={date}>
          {formatDate(date)}
        </time>
        <h3 className={styles.title}>{title}</h3>
      </div>
      
      <div className={styles.bodyWrapper}>
        <div className={`lab-entry__body ${styles.entryBody}`}>{body}</div>
      </div>
    </article>
  );
}
