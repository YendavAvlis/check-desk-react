// Jobava Studio 1.3 travel times, easing, impact timing and intensity.
export const motionStyles = [
  { value: 'hybrid', label: 'Dash + Impact', description: 'Light trails and a burst on capture.' },
  { value: 'glide', label: 'Glide', description: 'Smooth travel with a soft fade on capture.' },
  { value: 'dash', label: 'Dash', description: 'Light trails and an expanding ring.' },
  { value: 'impact', label: 'Impact', description: 'Two afterimages and a burst on capture.' },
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
  const travel = Math.round((back ? 215 : glide ? 310 : echo ? 265 : 215) * factor);
  const hit = Math.round(travel * (glide || echo ? 0.82 : 0.72));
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
