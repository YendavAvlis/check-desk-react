import React, { useState } from 'react';
import { Chess } from 'chess.js';
import { ArrowRight, Check, ChevronRight, FlipVertical2, Play, RotateCcw } from 'lucide-react';
import { Board } from './board';
import { BoardSurface } from './board-art';
import type { replay } from './chess';
import { modernBook } from './modern-book.mjs';
import { startPly } from './opening-practice-model.mjs';

type Props = {
  lesson: (typeof modernBook.lines)[number];
  data: NonNullable<ReturnType<typeof replay>>;
  practice: () => void;
  next: () => void;
};

export function ModernStudy({ lesson, data, practice, next }: Props) {
  const [choice, setChoice] = useState<number | null>(null);
  const [black, setBlack] = useState(true);
  const [showLine, setShowLine] = useState(false);
  const at = startPly('Black', lesson);
  const last = new Chess(data.fens[at - 1]).move(data.moves[at - 1]);
  const correct = choice === lesson.answer;
  return (
    <>
      {showLine ? (
        <Board pgn={lesson.line} black={black} />
      ) : (
        <>
          <div className="six-between modern-turn">
            <b>
              Black to move · After {lesson.turn}.{last.san}
            </b>
            <button onClick={() => setBlack(!black)} aria-label="Flip board" title="Flip board">
              <FlipVertical2 />
            </button>
          </div>
          <BoardSurface
            chess={new Chess(data.fens[at])}
            black={black}
            lastMove={[last.from, last.to]}
            label={lesson.name + ' · Black to move'}
          />
        </>
      )}
      <div className="op-tip modern-question">
        {!showLine && (
          <>
            <b id="modern-prompt">{lesson.question}</b>
            <div role="group" aria-labelledby="modern-prompt" className="modern-answers">
              {lesson.options.map((option, i) => (
                <button key={option} aria-pressed={choice === i} onClick={() => setChoice(i)}>
                  {choice === i && (correct ? <Check /> : <RotateCcw />)}
                  {option}
                </button>
              ))}
            </div>
          </>
        )}
        <div role="status" aria-live="polite">
          {showLine
            ? lesson.notes
            : choice !== null && (
                <>
                  <strong>{correct ? 'Correct. ' : 'Try again. '}</strong>
                  {correct ? lesson.notes : lesson.explain}
                </>
              )}
        </div>
        <div className="six-row">
          <button onClick={() => setShowLine(!showLine)}>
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
          <button className="primary" onClick={practice}>
            Practice from move {lesson.turn} <ArrowRight />
          </button>
        </div>
        {correct && (
          <button onClick={next}>
            {lesson === modernBook.lines.at(-1) ? 'Return to first lesson' : 'Next lesson'}
            <ChevronRight />
          </button>
        )}
      </div>
    </>
  );
}
