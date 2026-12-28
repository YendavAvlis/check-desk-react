import React from 'react';
import { Brain, CalendarCheck, Flag } from 'lucide-react';
import { DailyCoach } from './daily-coach';
import { Calculation } from './calculation-trainer';
import { EndgameAcademy } from './endgame-academy';
import type { TrainingProps } from './types';
import './development.css';
import './adaptive.css';
import './practice.css';

const pages = [
  {
    id: 'Daily',
    name: 'Daily coach',
    title: 'Daily coach',
    label: 'Personalised training',
    icon: CalendarCheck,
    panel: DailyCoach,
  },
  {
    id: 'Calculate',
    name: 'Calculation trainer',
    title: 'Calculation & visualisation',
    label: 'Think ahead',
    icon: Brain,
    panel: Calculation,
  },
  {
    id: 'EndgameAcademy',
    name: 'Endgame Course',
    title: 'Silman’s Endgame Course',
    label: 'Jeremy Silman · From beginner to master',
    icon: Flag,
    panel: EndgameAcademy,
  },
];
export default function PracticeHub({ page, ...props }: TrainingProps & { page: string }) {
  const active = pages.find((p) => p.id === page)!;
  return (
    <div className="cd6 at-page pc-page">
      <div className="six-title six-between at-heading">
        <div>
          <span className="six-label">
            <active.icon />
            {active.label}
          </span>
          <h1>{active.title}</h1>
        </div>
        <div className="six-row">
          {pages
            .filter((p) => p.id !== page)
            .map((p) => (
              <button key={p.id} onClick={() => props.navigate(p.id)}>
                <p.icon />
                {p.name}
              </button>
            ))}
        </div>
      </div>
      <active.panel {...props} />
    </div>
  );
}
