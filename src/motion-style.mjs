// Jobava Studio 1.3 travel times, easing, impact timing and intensity.
export const motionStyles = [
  { value: 'hybrid', label: 'Dash + Impact', description: 'Light trails and a burst on capture.' },
  { value: 'glide', label: 'Glide', description: 'Smooth travel with a soft fade on capture.' },
  { value: 'dash', label: 'Dash', description: 'Light trails and an expanding ring.' },
  { value: 'impact', label: 'Impact', description: 'Two afterimages and a burst on capture.' },
  { value: 'vault', label: 'Vault', description: 'Leap above the board and land with a shockwave.' },
  { value: 'rift', label: 'Rift', description: 'Cross through portals that pull captures inward.' },
  {
    value: 'signature',
    label: 'Signature',
    description: 'Six distinct moves and captures in Classic, Ninja or Ink.',
  },
];
export const signatureVariants = [
  { value: 'classic', label: 'Classic', icon: 'fingerprint' },
  { value: 'ninja', label: 'Ninja', icon: 'sword' },
  { value: 'ink', label: 'Ink', icon: 'brush' },
];
export const motionStrengths = [
  { value: 'subtle', label: 'Subtle', power: 0.58, sparks: 7 },
  { value: 'balanced', label: 'Balanced', power: 1, sparks: 11 },
  { value: 'bold', label: 'Bold', power: 1.32, sparks: 15 },
];
// Retain the persisted Chess Desk speed keys. Each style has its own travel time.
export const motionSpeeds = [
  { value: 0, label: 'Instant', factor: 0 },
  { value: 100, label: 'Quick', factor: 0.74 },
  { value: 150, label: 'Balanced', factor: 1 },
  { value: 250, label: 'Smooth', factor: 1.32 },
];

export function motionStyle(prefs, back = false) {
  const style = back ? 'glide' : prefs.moveStyle;
  const { power, sparks } = motionStrengths.find((s) => s.value === prefs.moveStrength) ?? motionStrengths[1];
  const { factor } = motionSpeeds.find((s) => s.value === prefs.animationMs) ?? motionSpeeds[2];
  const glide = style === 'glide',
    echo = style === 'impact';
  const ninja = prefs.signatureVariant === 'ninja';
  const base = { glide: 310, impact: 265, vault: 340, rift: 300, signature: ninja ? 280 : 360 };
  const travel = Math.round((back ? 215 : (base[style] ?? 215)) * factor);
  const contact = { glide: 0.82, impact: 0.82, vault: 0.76, rift: 0.62, signature: ninja ? 0.8 : 0.76 };
  const hit = Math.round(travel * (contact[style] ?? 0.72));
  const curve = glide ? 'ease-in-out' : echo ? 'cubic-bezier(.55,-.09,.2,1.04)' : 'cubic-bezier(.38,0,.16,1)';
  return {
    style,
    glide,
    echo,
    power,
    factor,
    travel,
    hit,
    curve,
    sparks: echo || style === 'hybrid' ? sparks : 0,
  };
}

export function trailGeometry(dx, dy) {
  return {
    angle: Math.atan2(dy, dx) + 'rad',
    span: Math.min(2.6, Math.hypot(dx, dy) * 0.82) * 100 + '%',
  };
}

// The shadow stays on the board. The piece follows the same ground path
// with a separate parabolic lift, limited by the top edge of the viewport.
export function vaultFrames(dx, dy, row, knight, power, contact) {
  const ground = [],
    lift = [];
  const height = Math.min(0.68, (knight ? 0.54 : 0.29 + Math.hypot(dx, dy) * 0.045) * power);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const offset = t * contact;
    const arc = 4 * t * (1 - t);
    const clearance = row + dy * (1 - t);
    const rise = Math.min(height * arc, clearance * 0.7 + 0.035 * arc);
    // Even a horizontal move on the top rank is lifted in depth.
    const scale = 1 + Math.min(0.14 * power, clearance + 0.07) * arc;
    const tilt = -Math.sign(dx) * 6 * power * arc;
    ground.push({ offset, transform: translate(dx * (1 - t), dy * (1 - t)) });
    lift.push({
      offset,
      transform: 'translateY(' + -rise * 100 + '%) rotate(' + tilt + 'deg) scale(' + scale + ')',
    });
  }
  ground.push({ offset: 1, transform: translate(0, 0) });
  lift.push(
    {
      offset: contact + (1 - contact) * 0.32,
      transform: 'translateY(4%) scale(' + (1 + 0.07 * power) + ',' + (1 - 0.11 * power) + ')',
    },
    { offset: 1, transform: 'none' },
  );
  return { ground, lift };
}

function translate(dx, dy) {
  return 'translate3d(' + dx * 100 + '%,' + dy * 100 + '%,0)';
}

// Switch squares only while the traveler is invisible. The connecting
// streak shows the exact path even during a fast, long-range move.
export function riftFrames(dx, dy, contact, power) {
  const start = translate(dx, dy),
    end = translate(0, 0);
  return [
    { offset: 0, opacity: 1, transform: start + ' scale(1)' },
    { offset: 0.18, opacity: 1, transform: start + ' scale(.76,1.06)' },
    { offset: 0.34, opacity: 0, transform: start + ' scale(.03,.68)' },
    { offset: contact, opacity: 0, transform: end + ' scale(.03,.68)' },
    { offset: 0.84, opacity: 1, transform: end + ' scale(' + (1 + 0.08 * power) + ',1.02)' },
    { offset: 1, opacity: 1, transform: end + ' scale(1)' },
  ];
}
