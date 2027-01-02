import React, { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { Play, Swords, Timer } from 'lucide-react';
import { BoardSurface, PieceArt } from './board-art';
import { Segmented } from './controls';
import { signatureVariants } from './motion-style.mjs';
import { variantDetails } from './signature-variants.mjs';
import { signatures, samplePosition } from './signature.mjs';

type PreviewProps = { pieceSet: string; variant: string; onVariant: (value: string) => void };

export function SignaturePreview({ pieceSet, variant, onVariant }: PreviewProps) {
  const [sample, select] = useState(signatures[0]);
  const [request, setRequest] = useState<{ action: 'move' | 'take'; id: number } | null>(null);
  const [slow, setSlow] = useState(false);
  const [played, setPlayed] = useState(false);
  useEffect(() => {
    if (!request) return;
    const timer = window.setTimeout(() => setPlayed(true), 150);
    return () => clearTimeout(timer);
  }, [request]);
  const game = samplePosition(Chess, sample);
  const last = played && request ? game.move({ from: 'd4', to: sample[request.action] }) : null;
  function play(action: 'move' | 'take') {
    setPlayed(false);
    setRequest((prev) => ({ action, id: (prev?.id ?? 0) + 1 }));
  }
  return (
    <section className="signature-preview" aria-label="Signature preview">
      <BoardSurface
        chess={game}
        slowPreview={slow}
        key={variant + sample.type + (request?.id ?? 0)}
        label="Signature preview board"
        lastMove={last ? [last.from, last.to] : []}
      />
      <div className="stack">
        <Segmented
          label="Signature variant"
          value={variant}
          options={signatureVariants}
          onChange={(value) => {
            setRequest(null);
            setPlayed(false);
            onVariant(value);
          }}
        />
        <div className="signature-controls">
          <div className="eyebrow">Preview by piece</div>
          <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)}>
            <Timer size={15} aria-hidden="true" /> Half speed
          </button>
        </div>
        <div role="group" aria-label="Preview piece" className="signature-pieces">
          {signatures.map((piece) => (
            <button
              key={piece.type}
              type="button"
              aria-pressed={piece === sample}
              onClick={() => {
                select(piece);
                setRequest(null);
                setPlayed(false);
              }}
            >
              <PieceArt code={'w' + piece.type} set={pieceSet} />
              {piece.name}
            </button>
          ))}
        </div>
        <small aria-live="polite">
          {variantDetails[variant]?.[sample.type] ?? sample.detail} {last?.san}
        </small>
        <div className="signature-actions">
          <button type="button" onClick={() => play('move')}>
            <Play size={15} aria-hidden="true" />
            Move
          </button>
          <button type="button" className="primary" onClick={() => play('take')}>
            <Swords size={15} aria-hidden="true" />
            Capture
          </button>
        </div>
      </div>
    </section>
  );
}
