import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Check,
  CircleHelp,
  Eye,
  FlipVertical,
  RefreshCw,
  Shuffle,
  Shield,
  GitBranch as GitBranchIcon,
} from 'lucide-react';
import { Segmented } from './controls';
import { Alternative, PlayOn, PracticeBoard, TrainingHeading } from './adaptive-ui';
import { branches, moveText, playRound, poolRows, pools, trapLine, traps } from './adaptive-book.mjs';
import { boardAfter, recordDrill } from './sparring-model.mjs';
import { repertoireIndex, saveBookLines } from './opening-practice-model.mjs';
import { uid } from './model.mjs';
import type { TrainingProps } from './types';

function Traps({ s, busy, save, navigate }: TrainingProps) {
  const [index, choose] = useState(0),
    [mode, setMode] = useState('punish');
  const trap = traps[index],
    defend = mode === 'avoid',
    line = trapLine(trap, defend);
  const [n, setN] = useState(0),
    [wrong, setWrong] = useState(''),
    [hint, show] = useState(false),
    [help, setHelp] = useState(false);
  const moves = [...line.setup, ...line.moves.slice(0, n)];
  const done = n === line.moves.length,
    record = s.adaptive.practice[line.key];
  function restart() {
    setN(0);
    setWrong('');
    setHelp(false);
    show(false);
  }
  function play(lan: string) {
    if (busy || done) return;
    const san = boardAfter(moves).move(lan).san;
    if (san !== line.moves[n]) {
      setWrong(san);
      setHelp(true);
      return;
    }
    const next = Math.min(n + 2, line.moves.length);
    if (next === line.moves.length) save({ ...s, adaptive: recordDrill(s.adaptive, line.key, !help) });
    setN(next);
    setWrong('');
    show(false);
  }
  return (
    <>
      <div className="at-controls">
        <label>
          Trap
          <select
            value={index}
            onChange={(e) => {
              choose(+e.target.value);
              restart();
            }}
          >
            {traps.map((t, i) => (
              <option key={t.id} value={i}>
                {t.title}
              </option>
            ))}
          </select>
        </label>
        <Segmented
          label="Your task"
          value={mode}
          options={[
            { value: 'punish', label: 'Punish' },
            { value: 'avoid', label: 'Avoid' },
          ]}
          onChange={(v) => {
            setMode(v);
            restart();
          }}
        />
      </div>
      <div className="at-columns">
        <section className="card at-stack at-board">
          <div className="six-between">
            <b>{done ? 'Line complete' : line.color + ' to move'}</b>
            <small>
              {Math.ceil(n / 2)} / {Math.ceil(line.moves.length / 2)}{' '}
              {line.moves.length <= 2 ? 'decision' : 'decisions'}
            </small>
          </div>
          <PracticeBoard moves={moves} color={line.color} onMove={play} disabled={done || busy} />
          <p role="status" className="at-tip">
            {done
              ? help
                ? 'Completed with practice.'
                : 'Clean solution!'
              : hint
                ? 'Try ' + line.moves[n]
                : wrong
                  ? wrong + ' is outside this exercise. Try again.'
                  : defend
                    ? 'Avoid the tempting move and keep your position sound.'
                    : 'Find the forcing continuation after ' + trap.mistake + '.'}
          </p>
          <div className="six-row">
            {!done && (
              <button
                disabled={hint}
                onClick={() => {
                  show(true);
                  setHelp(true);
                }}
              >
                <CircleHelp />
                Reveal hint
              </button>
            )}
            <button onClick={restart}>
              <RefreshCw />
              Retry trap
            </button>
            {done && (
              <button
                className="primary"
                onClick={() => {
                  setMode(defend ? 'punish' : 'avoid');
                  restart();
                }}
              >
                Play the other side
              </button>
            )}
          </div>
        </section>
        <div className="at-stack">
          <section className="card at-stack">
            <span className="six-label">
              <Shield />
              Trap workshop
            </span>
            <h2>{trap.title}</h2>
            {trap.url && <a href={trap.url} target="_blank" rel="noreferrer">View Lichess study</a>}
            <p className="at-notation">{moveText(moves)}</p>
            <small>
              {record?.clean || 0} clean / {record?.runs || 0} {record?.runs === 1 ? 'attempt' : 'attempts'} ·
              Progress saves on completion
            </small>
            {done ? (
              <>
                <b>Why {trap.mistake} is risky</b>
                <p>{trap.why}</p>
                <p className="at-notation">
                  {trap.mistake} {trap.punish}
                </p>
                <b>How to avoid it</b>
                <p>{trap.avoid}</p>
                <p className="at-notation">{trap.safe}</p>
                <PlayOn moves={moves} color={line.color} origin={trap.title} navigate={navigate} />
              </>
            ) : (
              <p>
                Play both sides to learn the trap and a defence. The exercise follows one illustrative
                sequence.
              </p>
            )}
          </section>
          <button
            onClick={() => {
              choose((index + 1) % traps.length);
              restart();
            }}
          >
            Next trap
          </button>
        </div>
      </div>
    </>
  );
}

type Row = ReturnType<typeof poolRows>[number];
function Round({
  s,
  busy,
  save,
  navigate,
  rows,
  pool,
}: { rows: Row[]; pool: (typeof pools)[number] } & TrainingProps) {
  const { color } = pool;
  const [round, setRound] = useState(() => playRound(rows, [], color)),
    [flip, setFlip] = useState(false);
  const [alternative, setAlternative] = useState(''),
    [errors, setErrors] = useState(0),
    [hints, setHints] = useState(0);
  const [revealed, reveal] = useState(false),
    [named, setNamed] = useState(false),
    [saved, setSaved] = useState(false);
  const { moves, completed } = round;
  const { choices, compatible } = branches(rows, moves);
  const done = !!completed;
  const board = boardAfter(moves);
  const at = board.moveNumber();
  const display = alternative ? [...moves, alternative] : moves;
  const current = rows.find((r) => r.key === completed?.key);
  const showNames = named || done;
  const hint = () => {
    if (!revealed) {
      setHints((n) => n + 1);
      reveal(true);
    }
  };
  function restart() {
    setRound(playRound(rows, [], color));
    setErrors(0);
    setHints(0);
    setAlternative('');
    setSaved(false);
    reveal(false);
    setNamed(false);
  }
  function play(lan: string) {
    if (done || alternative || busy) return;
    const san = new Chess(board.fen()).move(lan).san;
    if (!choices.includes(san)) {
      setAlternative(san);
      setErrors((x) => x + 1);
      return;
    }
    setRound(playRound(rows, [...moves, san], color));
    reveal(false);
  }
  function record() {
    if (!completed || saved || busy) return;
    const attempt = { questions: Math.ceil(moves.length / 2), errors, hints };
    save({
      ...s,
      repertoire: saveBookLines(s.repertoire, completed.family, [completed.branch], uid, attempt),
    });
    setSaved(true);
  }
  return (
    <div className="at-columns">
      <section className="card at-stack at-board">
        <div className="six-between">
          <b>
            {done ? 'Line complete' : alternative ? 'Checking ' + alternative : color + ' to move · ' + at}
          </b>
          <small>
            {errors} outside book · {hints} {hints === 1 ? 'hint' : 'hints'}
          </small>
        </div>
        <PracticeBoard
          moves={display}
          color={color}
          onMove={play}
          flipped={flip}
          disabled={busy || done || !!alternative}
        />
        {alternative ? (
          <>
            <Alternative fen={board.fen()} move={alternative} />
            <button className="primary" onClick={() => setAlternative('')}>
              Retry position
            </button>
            <PlayOn navigate={navigate} color={color} moves={display} origin="Outside the opening book" />
          </>
        ) : done && current ? (
          <div className="at-stack at-tip" role="status">
            <span className="six-label">
              <Check />
              {current.family.name}
            </span>
            <h2>{current.branch.name}</h2>
            <p>{current.branch.notes}</p>
            <button className="primary" disabled={saved || busy} onClick={record}>
              {saved ? 'Attempt saved ✓' : 'Save attempt & schedule review'}
            </button>
            <small>
              {saved
                ? current.mastery +
                  '% mastery · ' +
                  (errors || hints ? 'Review in 10 minutes' : 'Review scheduled')
                : 'Save to record recall and add this line to your repertoire.'}
            </small>
            <PlayOn navigate={navigate} color={color} moves={moves} origin={current.branch.name} />
            <PlayOn
              navigate={navigate}
              color={color}
              moves={moves}
              origin={current.branch.name}
              style="tal"
            />
          </div>
        ) : (
          <div className="at-tip" role="status">
            {revealed
              ? 'Book choices · ' + choices.join(' / ')
              : moves.length
                ? 'Opponent played ' + moves.at(-1) + ' · Find a continuation.'
                : 'Play your first move. The reply will vary.'}
          </div>
        )}
        <div className="six-row">
          {!done && !alternative && (
            <button onClick={hint} disabled={revealed}>
              <CircleHelp />
              Reveal hint
            </button>
          )}
          <button onClick={() => setFlip((x) => !x)}>
            <FlipVertical />
            Flip board
          </button>
          <button onClick={restart}>
            <Shuffle />
            New round
          </button>
        </div>
      </section>
      <div className="at-stack">
        <section className="card at-stack">
          <span className="six-label">
            <GitBranchIcon />
            {compatible.length} compatible {compatible.length === 1 ? 'line' : 'lines'}
          </span>
          <h2>{showNames ? current?.family.name || pool.label : 'Variation hidden'}</h2>
          <p>
            {showNames
              ? compatible
                  .slice(0, 4)
                  .map((r) => r.branch.name)
                  .join(' · ') + (compatible.length > 4 ? ' …' : '')
              : 'Play any covered move. Replies vary, with extra weight for weaker lines and overdue reviews.'}
          </p>
          <div className="at-notation">{moveText(display) || 'Starting position'}</div>
          {!showNames && (
            <button
              onClick={() => {
                setNamed(true);
                setHints((n) => n + 1);
              }}
            >
              <Eye />
              Reveal names · 1 hint
            </button>
          )}
          <small>
            Recall scores measure your memory of a line. An alternative can still be a strong chess move.
          </small>
        </section>
        <section className="card at-stack">
          <div className="six-between">
            <h3>Variation mastery</h3>
            <span className="six-label">{rows.filter((r) => r.status === 'Due').length} due</span>
          </div>
          <p>Each clean attempt in your last five earns 20%. Empty slots earn zero.</p>
          <div className="at-mastery">
            {rows.map((row, i) => (
              <div key={row.key}>
                <div className="six-between">
                  <span>{showNames ? row.branch.name : 'Line ' + (i + 1)}</span>
                  <b>{row.mastery}%</b>
                </div>
                <progress aria-label={'Line ' + (i + 1) + ' mastery'} value={row.mastery} max={100} />
                <small>
                  {row.status} · {row.record?.attempts || 0} saved
                </small>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
export function AdaptiveTrainer(props: TrainingProps) {
  const [id, setId] = useState(() =>
    pools.some((p) => p.id === props.target) ? props.target : 'italian-mix',
  );
  const [mode, setMode] = useState('mix');
  const index = useMemo(() => repertoireIndex(props.s.repertoire), [props.s.repertoire]);
  const pool = pools.find((p) => p.id === id)!;
  return (
    <div className="cd6 at-page">
      <TrainingHeading page="Adaptive" navigate={props.navigate} />
      <div className="at-controls">
        <Segmented
          label="Practice"
          value={mode}
          options={[
            { value: 'mix', label: 'Mixed replies' },
            { value: 'traps', label: 'Traps & refutations' },
          ]}
          onChange={setMode}
        />
        {mode === 'mix' && (
          <label>
            Opening pool
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {['White', 'Black'].map((color) => (
                <optgroup key={color} label={'Play as ' + color}>
                  {pools
                    .filter((p) => p.color === color)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {color} · {p.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        )}
      </div>
      {mode === 'mix' ? (
        <Round key={id} {...props} rows={poolRows(id, index)} pool={pool} />
      ) : (
        <Traps {...props} />
      )}
    </div>
  );
}
