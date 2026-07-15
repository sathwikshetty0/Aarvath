import Image from 'next/image';
import type { TeamMember } from '@/types';
import styles from './PersonCard.module.css';

interface PersonCardProps {
  member: TeamMember;
}

const BLUR_DATA_URL =
  'data:image/svg+xml;base64,' +
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="#08080A"/></svg>'
  ).toString('base64');

export default function PersonCard({ member }: PersonCardProps) {
  const { name, role, education, description, photo } = member;

  return (
    <article className={styles.card}>
      {/* Photo at 3:4 aspect ratio */}
      <div className={styles.photoWrapper}>
        <Image
          src={photo}
          alt={`Portrait of ${name}`}
          fill
          className={styles.photoTreatment}
          placeholder="blur"
          blurDataURL={BLUR_DATA_URL}
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
        />
        <div className={styles.gradientOverlay} />
      </div>

      {/* Card body */}
      <div className={styles.body}>
        <h3 className={styles.name}>{name}</h3>
        <p className={styles.role}>{role}</p>
        {education && <p className={styles.education}>{education}</p>}
        {description && <p className={styles.description}>{description}</p>}
      </div>
    </article>
  );
}
