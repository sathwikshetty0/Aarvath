'use client';

import { useEffect, useRef, useState } from 'react';
import type { ProcessStageData } from '@/types';
import { useScrollReveal } from '@/lib/use-scroll-reveal';
import styles from './ProcessStage.module.css';

interface ProcessStageProps {
  stage: ProcessStageData;
  index: number;
  total: number;
}

export default function ProcessStage({ stage, index, total }: ProcessStageProps) {
  const [ref, isVisible] = useScrollReveal<HTMLDivElement>(0.3);
  
  // Format index as "01 / 05"
  const formattedIndex = `0${index + 1} / 0${total}`;
  const isEven = index % 2 === 0;

  return (
    <div
      ref={ref}
      className={`${styles.stage} ${isEven ? styles.even : styles.odd} ${isVisible ? styles.isVisible : ''}`}
      data-testid={`process-stage-${stage.id}`}
      data-stage-id={stage.id}
    >
      <div className={styles.node} aria-hidden="true" />
      
      <div className={styles.content}>
        <div className={styles.index}>{formattedIndex}</div>
        <h3 className={styles.title}>{stage.title}</h3>
        {stage.subtitle && <p className={styles.subtitle}>{stage.subtitle}</p>}
        <p className={styles.description}>{stage.description}</p>
      </div>
    </div>
  );
}
