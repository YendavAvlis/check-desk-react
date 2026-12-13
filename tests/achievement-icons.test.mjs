import test from 'node:test';
import assert from 'node:assert/strict';
import {ACHIEVEMENT_ICONS,achievementIcon} from '../src/achievement-icons.mjs';
import {achievements} from '../src/ux-model.mjs';
import {defaults} from '../src/model.mjs';

test('all eight existing achievement IDs have distinct Lucide icon names',()=>{
  const rows=achievements(defaults());
  assert.equal(rows.length,8);
  assert.deepEqual(Object.keys(ACHIEVEMENT_ICONS).sort(),rows.map(r=>r.id).sort());
  assert.equal(new Set(rows.map(r=>achievementIcon(r.id))).size,8);
  for(const r of rows)assert.match(achievementIcon(r.id),/^[a-z]+$/);
});
test('unlocking an achievement preserves its icon identity and existing progress rules',()=>{
  const s=defaults();s.stats.chess_rapid={best:{rating:1362}};
  const before=achievements(s).find(r=>r.id==='elo1400');
  assert.equal(before.earned,false);assert.equal(before.progress,1362/1400);
  s.stats.chess_rapid.best.rating=1400;
  const after=achievements(s).find(r=>r.id==='elo1400');
  assert.equal(after.earned,true);assert.equal(after.progress,1);
  assert.equal(achievementIcon(before.id),achievementIcon(after.id));
});
test('unknown achievement IDs safely use a fallback icon',()=>{
  assert.equal(achievementIcon('unknown'),'star');
  assert.equal(achievementIcon('constructor'),achievementIcon('unknown'));
});
