import React from 'react';
import { AdaptiveTrainer } from './adaptive-trainer';
import { OpeningInsights } from './opening-insights';
import { Sparring } from './sparring';
import type { TrainingProps } from './types';

export default function Adaptive({ page, ...props }: TrainingProps & { page: string }) {
  if (page === 'Performance') return <OpeningInsights {...props} />;
  if (page === 'Spar') return <Sparring {...props} />;
  return <AdaptiveTrainer {...props} />;
}
