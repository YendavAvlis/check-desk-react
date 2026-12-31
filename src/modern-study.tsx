import React, { useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowRight, Check, ChevronRight, FlipVertical2, GitBranch, Play, RotateCcw } from 'lucide-react';
import { Board } from './board';
import { BoardSurface } from './board-art';
import type { replay } from './chess';
import { startPly } from './opening-practice-model.mjs';

type Decision = {
  turn: number;
  question: string;
  options: string[];
  answer: number;
  explain: string;
  hints?: Record<string, string>;
  feedback?: string;
};
type Props = {
  lesson: Decision & {
    name: string;
    line: string;
    replayLine?: string;
    comparison?: { title: string; line: string; notes: string };
    notes: string;
    followUps?: Decision[];
  };
  color: string;
  lastLesson: boolean;
  data: NonNullable<ReturnType<typeof replay>>;
  practice: (turn: number) => void;
  next: () => void;
};

export function GuidedStudy({ lesson, color, lastLesson, data, practice, next }: Props) {
  const [choice, setChoice] = useState<number | null>(null);
  const [black, setBlack] = useState(color === 'Black');
  const [view, setView] = useState<'question' | 'replay' | 'comparison'>('question');
  const showLine = view !== 'question';
  const comparison = view === 'comparison' ? lesson.comparison : undefined;
  const [step, setStep] = useState(0);
  const header = useRef<HTMLDivElement>(null);
  const decisions: Decision[] = [lesson, ...(lesson.followUps || [])];
  const current = decisions[step];
  const at = startPly(color, current);
  const last = new Chess(data.fens[at - 1]).move(data.moves[at - 1]);
  const correct = choice === current.answer;
  const lastStep = step === decisions.length - 1;
  function changeStep(index: number) {
    setChoice(null);
    setStep(index);
    header.current?.focus({ preventScroll: true });
    header.current?.scrollIntoView({ block: 'start' });
  }
  return (
    <>
      {showLine ? (
        <>
          {lesson.comparison && (
            <div className="six-between">
              <b aria-live="polite">{comparison ? comparison.title : 'Study line'}</b>
              <button onClick={() => setView(comparison ? 'replay' : 'comparison')}>
                <GitBranch aria-hidden="true" />
                {comparison ? 'Return to study line' : 'Compare ' + lesson.comparison.title}
              </button>
            </div>
          )}
          <Board pgn={comparison?.line || lesson.replayLine || lesson.line} black={black} />
        </>
      ) : (
        <>
          <div className="six-between modern-turn" ref={header} tabIndex={-1}>
            <div aria-live="polite">
              <b>
                {color} to move · After {Math.ceil(at / 2)}
                {color === 'White' ? '…' : '.'}
                {last.san}
              </b>
              {decisions.length > 1 && (
                <small>
                  Decision {step + 1} of {decisions.length}
                </small>
              )}
            </div>
            <button onClick={() => setBlack(!black)} aria-label="Flip board" title="Flip board">
              <FlipVertical2 />
            </button>
          </div>
          <BoardSurface
            chess={new Chess(data.fens[at])}
            black={black}
            lastMove={[last.from, last.to]}
            label={lesson.name + ' · ' + color + ' to move'}
          />
        </>
      )}
      <div className="op-tip modern-question">
        {!showLine && (
          <>
            <b id="modern-prompt">{current.question}</b>
            <div role="group" aria-labelledby="modern-prompt" className="modern-answers">
              {current.options.map((option, i) => (
                <button key={step + '-' + option} aria-pressed={choice === i} onClick={() => setChoice(i)}>
                  {choice === i && (correct ? <Check /> : <RotateCcw />)}
                  {option}
                </button>
              ))}
            </div>
          </>
        )}
        <div role="status" aria-live="polite">
          {showLine
            ? comparison?.notes || lesson.notes
            : choice !== null && (
                <>
                  <strong>{correct ? 'Correct. ' : 'Try again. '}</strong>
                  {correct
                    ? current.feedback || lesson.notes
                    : current.hints?.[current.options[choice]] || current.explain}
                </>
              )}
        </div>
        {!showLine && correct && !lastStep && (
          <button className="primary" onClick={() => changeStep(step + 1)}>
            Next decision <ChevronRight />
          </button>
        )}
        <div className="six-row">
          <button onClick={() => setView(showLine ? 'question' : 'replay')}>
            {showLine ? (
              <>
                <RotateCcw /> Back to question
              </>
            ) : (
              <>
                <Play /> Replay line
              </>
            )}
          </button>
          {!comparison && (
            <button
              className={correct && !lastStep && !showLine ? undefined : 'primary'}
              onClick={() => practice(current.turn)}
            >
              Practice from move {current.turn} <ArrowRight />
            </button>
          )}
        </div>
        {!showLine && step > 0 && <button onClick={() => changeStep(step - 1)}>Previous decision</button>}
        {correct && lastStep && (
          <button onClick={next}>
            {lastLesson ? 'Return to first lesson' : 'Next lesson'}
            <ChevronRight />
          </button>
        )}
      </div>
    </>
  );
}
