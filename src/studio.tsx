import React, { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
  Goal,
  Trophy,
  ScanEye,
  Percent,
  ChevronRight,
  RotateCcw,
  Swords,
  Play,
  CalendarDays,
  Zap,
  Waves,
  Sparkles,
  Orbit,
  Rabbit,
  Eclipse,
  Fingerprint,
  Check,
  Pause,
} from 'lucide-react';
import { Segmented } from './controls';
import { motionStyles, motionStrengths, motionSpeeds, motionStyle } from './motion-style.mjs';
import { BoardSurface } from './board-art';
import { SignaturePreview } from './signature-preview';

// Faceted knight and perspective board. All colors come from the active palette.
export function KnightArt() {
  return (
    <svg className="studio-art" viewBox="0 0 485 230" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ch-metal" x2="1" y2=".55">
          <stop stopColor="var(--ink)" />
          <stop offset=".43" stopColor="var(--green)" />
          <stop offset="1" stopColor="var(--chrome)" />
        </linearGradient>
        <linearGradient id="ch-plinth">
          <stop stopColor="var(--chrome)" />
          <stop offset=".18" stopColor="var(--green)" />
          <stop offset=".6" stopColor="var(--panel)" />
          <stop offset="1" stopColor="var(--bg)" />
        </linearGradient>
        <radialGradient id="ch-halo">
          <stop stopColor="var(--green)" stopOpacity=".32" />
          <stop offset="1" stopColor="var(--green)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse fill="url(#ch-halo)" cx="301" cy="121" rx="219" ry="151" />
      <g stroke="var(--gold)" strokeWidth=".8">
        <circle cx="300" cy="131" r="106" opacity=".44" />
        <circle cx="300" cy="131" r="115" strokeDasharray="1 5" opacity=".56" />
        <path d="M168 131h264M300 12v202" opacity=".28" />
      </g>
      <g fill="var(--gold)">
        <path d="M300 7l3 9-3 8-3-8zM394 53l2 8 7 2-7 2-2 8-2-8-7-2 7-2zM186 94l1.6 6 6 1.6-6 1.6-1.6 6-1.6-6-6-1.6 6-1.6z" />
        <circle cx="222" cy="51" r="2.2" />
        <circle cx="430" cy="118" r="1.6" />
      </g>
      <g opacity=".19" fill="var(--green)">
        {[0, 1, 2, 3].map((i) => {
          const ys = [162, 172, 187, 208, 239],
            w = [32, 39, 49, 63, 84];
          return Array.from({ length: 16 }, (_, j) => {
            const k = j - 8;
            return (i + j) % 2 === 0 ? (
              <path
                key={i + '-' + j}
                d={`M${302 + k * w[i]} ${ys[i]} h${w[i]} L${302 + (k + 1) * w[i + 1]} ${ys[i + 1]} h-${w[i + 1]}Z`}
              />
            ) : null;
          });
        })}
      </g>
      <ellipse cx="313" cy="203" rx="116" ry="10" fill="var(--chrome)" opacity=".65" />
      <g strokeLinejoin="round">
        <path
          fill="url(#ch-metal)"
          stroke="var(--green)"
          strokeWidth="1.3"
          d="M238 176Q234 151 261 131L281 116 289 91 256 109 243 126 228 130 211 116 213 105 243 69 255 50 250 29 270 41 283 31 284 42Q338 40 359 85Q376 115 373 174Z"
        />
        <path fill="var(--chrome)" d="M284 43Q343 45 359 93L371 174 337 174 344 136 337 91 313 61Z" />
        <path
          fill="var(--panel)"
          d="M255 51L250 29 270 41 262 43ZM228 130L222 115 248 97 257 104 289 91 256 109 243 126Z"
        />
        <path fill="var(--green)" d="M237 174L261 131 281 116 289 91 309 80 305 116 277 149 274 175Z" />
        <path fill="var(--surface)" d="M277 174L288 146 313 118 309 80 331 103 334 142 324 174Z" />
        <path fill="var(--chrome)" opacity=".56" d="M262 44L244 70 213 105 252 86 272 54 300 49Z" />
        <path d="M248 73l17-8-11 13zM217 108l9-4-4 7z" fill="var(--bg)" />
        <path d="M252 74l9-5-6 6zM224 117l15-4-12 7z" fill="var(--gold)" />
        <path
          stroke="var(--gold)"
          strokeWidth="2.6"
          d="M285 39Q347 37 369 91L356 85 374 112 363 109 379 136 367 132 380 163 370 158"
        />
        <path
          stroke="var(--ink)"
          strokeWidth="1.7"
          opacity=".75"
          d="M214 105L247 66 257 52M242 163Q245 147 268 131L285 117 293 94"
        />
        <path
          d="M238 171H370L374 181 369 185 384 196V201H224V196L239 185 233 181Z"
          fill="url(#ch-plinth)"
          stroke="var(--green)"
        />
        <path d="M235 181H372M226 196H382" stroke="var(--gold)" strokeWidth="2.5" />
        <path d="M240 185H369" stroke="var(--chrome)" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function Welcome({
  user,
  navigate,
  hasGames,
  active,
}: {
  user: string;
  navigate: (tab: string) => void;
  hasGames: boolean;
  active: boolean;
}) {
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', month: 'short', day: 'numeric' });
  return (
    <section className="studio-welcome">
      <KnightArt />
      <div className="studio-copy">
        <div className="studio-date">
          <CalendarDays size={15} />
          {today}
        </div>
        <h1>
          Welcome back, <em>{user}</em>
        </h1>
        <div className="studio-actions">
          <button className="primary" onClick={() => navigate(active ? 'Tactics' : 'Openings')}>
            <Swords size={18} />
            {active ? 'Resume tactics' : 'Practice openings'}
            <ChevronRight size={16} />
          </button>
          <button onClick={() => navigate(hasGames ? 'Engine' : 'Daily')}>
            {hasGames ? 'Review game' : 'Daily plan'}
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

export function MetricIcon({ label }: { label: string }) {
  const M = {
    'Current rating': ChartNoAxesCombined,
    'Best rating': Trophy,
    'Rating goal': Goal,
    'Overall score': Percent,
    'Games reviewed': ScanEye,
  }[label];
  return M ? <M size={17} aria-hidden="true" /> : null;
}

export function FirstGames({ open }: { open: () => void }) {
  return (
    <div className="studio-empty">
      <div className="studio-empty-icon">
        <ChartNoAxesCombined size={31} />
      </div>
      <h3>Start your rating history</h3>
      <p>Sync Chess.com or import a rated game to see your progress here.</p>
      <button onClick={open}>
        <BookOpen size={16} />
        Import a PGN
        <ArrowUpRight size={15} />
      </button>
    </div>
  );
}
const example = ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5'];
export function MotionSettings({ prefs, set }: { prefs: any; set: (key: string, value: any) => void }) {
  const instant = prefs.motion === 'reduced' || !prefs.animationMs;
  return (
    <section className="stack board-effects" aria-label="Board animations">
      <h3>Board animations</h3>
      <div className="motion-presets" role="group" aria-label="Move style">
        {motionStyles.map((style, index) => {
          const Icon = [Zap, Waves, Orbit, Sparkles, Rabbit, Eclipse, Fingerprint][index];
          const active = style.value === prefs.moveStyle;
          return (
            <button
              key={style.value}
              className={style.value === 'signature' ? 'signature-choice' : undefined}
              type="button"
              aria-label={style.label}
              aria-pressed={active}
              onClick={() => set('moveStyle', style.value)}
            >
              <span>
                <Icon aria-hidden="true" size={17} />
                {style.label}
                {active && <Check size={16} aria-hidden="true" />}
              </span>
              <small>{style.description}</small>
            </button>
          );
        })}
      </div>
      <div className="motion-options">
        <label>
          Piece animation
          <select value={prefs.animationMs} onChange={(e) => set('animationMs', Number(e.target.value))}>
            {motionSpeeds.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
                {value > 0 && ' · ' + motionStyle({ ...prefs, animationMs: value }).travel + ' ms'}
              </option>
            ))}
          </select>
        </label>
        <Segmented
          label="Effect intensity"
          options={motionStrengths}
          value={prefs.moveStrength}
          onChange={(v) => set('moveStrength', v)}
        />
      </div>
      {instant ? (
        <small>Moves appear instantly with your current settings.</small>
      ) : (
        <small className="effect-reduced">
          Your device’s reduced motion setting turns off board animations.
        </small>
      )}
      {prefs.moveStyle === 'signature' ? (
        <SignaturePreview
          pieceSet={prefs.pieceSet}
          variant={prefs.signatureVariant}
          onVariant={(value) => set('signatureVariant', value)}
        />
      ) : (
        <MotionPreview />
      )}
    </section>
  );
}
function MotionPreview() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!playing) return;
    if (step === example.length) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStep(step + 1), step ? 890 : 250);
    return () => clearTimeout(id);
  }, [step, playing]);
  const board = new Chess();
  let last;
  for (const san of example.slice(0, step)) last = board.move(san);
  return (
    <details
      className="motion-preview"
      onToggle={(e) => {
        if (!e.currentTarget.open) setPlaying(false);
      }}
    >
      <summary>Preview moves and captures</summary>
      <div>
        <BoardSurface
          chess={board}
          key={run}
          label="Motion preview board"
          lastMove={last ? [last.from, last.to] : []}
        />
        <div className="stack">
          <div className="eyebrow">Scandinavian Defence</div>
          <b aria-live="polite">{step ? example.slice(0, step).join('  ·  ') : 'Starting position'}</b>
          <small>
            Step through a pawn capture, a queen recapture and a knight move with your current settings.
          </small>
          <div className="actions wrap">
            <button
              className="primary"
              onClick={() => {
                if (step === example.length) {
                  setRun(run + 1);
                  setStep(0);
                }
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
              {playing ? 'Pause demo' : step === example.length ? 'Replay demo' : 'Play demo'}
            </button>
            <button
              disabled={step === example.length}
              onClick={() => {
                setPlaying(false);
                setStep(step + 1);
              }}
            >
              <Play size={16} />
              Play {example[step] || 'move'}
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setRun(run + 1);
                setStep(0);
              }}
            >
              <RotateCcw size={16} />
              Reset preview
            </button>
          </div>
        </div>
      </div>
    </details>
  );
}
