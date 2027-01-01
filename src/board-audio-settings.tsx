import React, { useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { Choice, Range, Segmented } from './controls';
import { playBoardSound, unlockAudio } from './board-sound';
import { soundSets, soundSetFor } from './board-audio.mjs';
import type { normalizeBoardPrefs } from './board-prefs.mjs';
import './board-audio.css';

type Props = {
  prefs: ReturnType<typeof normalizeBoardPrefs>;
  set: (key: string, value: boolean | number | string) => void;
};

const sounds = [
  { kind: 'move', label: 'Move sound', pref: 'moveSound' },
  { kind: 'capture', label: 'Capture sound', pref: 'captureSound' },
] as const;

export function BoardAudioSettings({ prefs, set }: Props) {
  const selected = soundSetFor(prefs.soundSet);
  const [blocked, setBlocked] = useState(false);
  async function preview(kind: 'move' | 'capture') {
    unlockAudio();
    setBlocked(!(await playBoardSound(kind, prefs.volume, selected.value)));
  }
  const Icon = prefs.sounds && prefs.volume && (prefs.moveSound || prefs.captureSound) ? Volume2 : VolumeX;
  return (
    <section className="board-audio stack" aria-label="Board sounds">
      <h3>
        <Icon size={19} aria-hidden="true" /> Board sounds
      </h3>
      <Choice
        variant="switch"
        label="Move and capture sounds"
        checked={prefs.sounds}
        description={prefs.sounds ? 'Choose which sounds to play.' : 'Muted. Your sound settings are saved.'}
        onChange={(checked) => {
          setBlocked(false);
          set('sounds', checked);
        }}
      />
      {prefs.sounds && (
        <>
          <Segmented
            label="Sound set"
            value={selected.value}
            options={soundSets}
            onChange={(value) => {
              setBlocked(false);
              set('soundSet', value);
            }}
          />
          <div className="sound-clips">
            {sounds.map(({ kind, label, pref }) => (
              <div key={kind} className="sound-clip">
                <Choice
                  variant="switch"
                  label={label}
                  description={selected[kind]}
                  checked={prefs[pref]}
                  onChange={(checked) => set(pref, checked)}
                />
                <button
                  type="button"
                  disabled={!prefs[pref] || !prefs.volume}
                  onClick={() => void preview(kind)}
                  aria-label={'Test ' + kind + ' sound'}
                >
                  <Play size={15} aria-hidden="true" /> Test
                </button>
              </div>
            ))}
          </div>
          <label>
            Sound volume · {prefs.volume}%
            <Range
              min="0"
              max="100"
              step="5"
              value={prefs.volume}
              aria-label="Sound volume"
              aria-valuetext={prefs.volume + ' percent'}
              onChange={(e) => set('volume', +e.target.value)}
            />
          </label>
          <small role="status">
            {!prefs.volume
              ? 'Volume is at zero.'
              : !prefs.moveSound && !prefs.captureSound
                ? 'Both sounds are off.'
                : blocked
                  ? 'Playback unavailable. Check site sound permissions and tap Test again.'
                  : 'Check adds a brief accent to the selected sound.'}
          </small>
        </>
      )}
    </section>
  );
}
