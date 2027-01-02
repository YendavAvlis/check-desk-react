// Chess Desk original artwork. All coordinates share a 100-unit board square.
// The two palettes use the same contours so a flip never changes the silhouette.
const names = {P:'pawn', N:'knight', B:'bishop', R:'rook', Q:'queen', K:'king'};

export function ninjaSvg(code) {
  if (!/^[wb][PNBRQK]$/.test(code)) throw new Error('Unknown Ninja piece ' + code);
  const black = code[0] === 'b';
  const role = code[1];
  const ink = '#0b101c';
  const body = black ? '#263044' : '#fffdf6';
  const shade = black ? '#121828' : '#c5cbd6';
  const glint = black ? '#687893' : '#ffffff';
  const red = black ? '#ff5547' : '#e63530';
  const mask = '#080d17';
  const layers = [];
  function path(d, fill = body, width = 3.8, stroke = ink) {
    layers.push(`<path d="${d}" fill="${fill}"${width ? ` stroke="${stroke}" stroke-width="${width}"` : ''}/>`);
  }
  const facet = (d, fill = shade) => path(d, fill, 0);
  const line = (d, w = 2.5, color = black ? glint : ink) => path(d, 'none', w, color);
  function jewel(x, y, r) {
    layers.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${body}" stroke="${ink}" stroke-width="3.2"/>`);
  }
  function eyes(y, size = 1) {
    layers.push(`<g transform="translate(50 ${y}) scale(${size})">`);
    facet('M-16 -4 L-2 0 Q-13 6 -16 -4 M16 -4 L2 0 Q13 6 16 -4', '#fffefa');
    layers.push('</g>');
  }
  function collar(top, w) {
    layers.push(`<g transform="translate(50 ${top}) scale(${w / 24} ${(81 - top) / 22})">`);
    path('M-23 22L-14 3H14L23 22Z');
    facet('M6 5H13L20 20H13Z');
    path('M-9 1L-16 -3L-24 5Q-11 10 -4 21H9L14 16Z');
    path('M-10 21Q-3 6 16 -3L24 5Q10 10 4 21Z');
    facet('M-6 20Q0 10 18 5Q7 12 3 20Z');
    if (black) line('M-18 3L-8 9M-5 15L13 2',2);
    layers.push('</g>');
  }
  function plinth(w) {
    layers.push(`<g transform="translate(50 0) scale(${w/30} 1)">`);
    path('M-26 84H26Q31 84 31 91L30 94Q0 96 -30 94L-31 91Q-31 84 -26 84Z');
    facet('M17 86H25Q29 86 29 92H21Z');
    path('M-23 78Q0 80 23 78Q28 78 28 85Q0 88 -28 85Q-28 78 -23 78Z',red,3);
    facet('M13 80L23 79.6Q26 79.6 26 84L18 84.5Z','#b7242c');
    if (black) line('M-26 89Q-11 91 11 90',2);
    layers.push('</g>');
  }
  switch (role) {
    case 'P':
      // A low hood and short knot keep the pawn well below the back rank.
      layers.push('<g transform="translate(4.5 8.5) scale(.91)">');
      path('M62 39Q74 30 84 32L87 42L72 43Q83 44 91 51L86 61Q78 50 64 48Z',red,3.4);
      collar(63,20);
      path('M50 22C34 22 26 35 27 48Q28 62 50 68Q72 62 73 48C74 35 66 22 50 22Z');
      facet('M55 25Q82 36 63 59L50 66Q73 45 55 25Z');
      facet('M30 46Q50 55 70 46Q65 63 50 68Q35 63 30 46Z',mask);
      eyes(54,0.92);
      path('M28 37Q49 33 72 37L73 45Q50 41 27 45Z',red,3.1);
      plinth(24);
      layers.push('</g>');
      break;
    case 'N':
      // Offset ear, visor and lamellar neck plates read as a horse in profile.
      path('M25 79L22 73Q28 65 42 54L47 45L43 31L39 18L53 11Q72 18 84 37L78 37L89 53L80 53L83 68L76 68L76 79Z');
      facet('M55 15Q70 22 80 35L73 35L85 51L75 51L79 66L73 66L74 77H63Q68 48 55 15Z');
      line('M54 27L65 22M60 40L78 34M56 57L78 51M47 72L76 65',3.3);
      path('M75 34L72 29M79 49L76 44M73 62L71 58','none',2.8,black ? glint : ink);
      path('M25 79L21 71Q42 57 44 45L35 48L26 58L16 59L9 50L19 32L20 25L27 22L25 10L36 16L38 6Q57 16 63 35Q65 49 57 58L46 79Z');
      facet('M45 16Q58 26 61 37L60 45L44 52L46 43Q56 32 45 16Z');
      facet('M25 71Q48 54 44 42L61 39Q62 56 38 64Z',ink);
      facet('M17 37L20 31L50 20Q43 43 17 37Z',mask);
      facet('M25 34L41 27Q35 37 25 34Z','#fffefa');
      line('M17 51L20 48',3);
      line('M50 19Q64 38 56 51L45 72',2.8,black ? '#acbbcc' : ink);
      path('M23 72H76V80H25Z',body,3);
      plinth(32);
      break;
    case 'B':
      collar(59,24);
      path('M50 8Q29 22 22 51Q22 59 50 69Q78 59 78 51Q71 22 50 8Z');
      facet('M50 11Q69 27 76 51L63 61Q67 42 50 11Z');
      facet('M28 53Q33 45 50 42Q67 45 72 53L50 69Z',mask);
      eyes(53);
      facet('M38 42Q48 27 63 19L68 26Q53 30 38 42Z',black ? '#bbc9df' : ink);
      if (black) line('M28 44Q36 23 49 14');
      plinth(28);
      break;
    case 'R':
      path('M21 80L30 53H70L79 80Z');
      facet('M60 56H69L76 78H68Z');
      path('M38 66V72M50 66V72M62 66V72','none',4.5,black ? glint : ink);
      path('M28 37Q26 52 13 55Q17 61 27 61H73Q83 61 87 55Q74 52 72 37Z');
      facet('M64 39L71 42L78 56H66Z');
      facet('M25 39H75L66 54H34Z',mask);
      eyes(49,1.07);
      path('M29 23Q27 37 14 39Q18 44 29 44H71Q82 44 86 39Q73 37 71 23Z');
      facet('M63 25L69 25L75 40L68 36Z');
      path('M21 26V12H33V20H44V12H56V20H67V12H79V26L72 30H28Z');
      line('M27 39L33 35H67L73 39',2.5);
      plinth(32);
      break;
    case 'Q':
      collar(60,27);
      path('M27 39H73L67 57L50 71L33 57Z');
      facet('M30 44H70L50 71Z',mask);
      eyes(53,1.07);
      path('M26 46L11 21L30 31L28 14L42 27L50 8L58 27L72 14L70 31L89 21L74 46Q50 40 26 46Z');
      facet('M55 41L72 19L67 34L84 26L73 43Z');
      for (const [x,y] of [[11,21],[28,14],[50,8],[72,14],[89,21]]) jewel(x,y,x===50?4.6:3.9);
      path('M24 40Q50 31 76 40L73 47Q50 41 27 47Z',body,3.2);
      facet('M45 40L50 34L55 40L50 46Z',red);
      plinth(30);
      break;
    case 'K':
      collar(61,30);
      path('M45 24V16H38V9H45V4H55V9H62V16H55V24Z',body,3.4);
      path('M10 62L22 39Q30 20 50 20Q70 20 78 39L90 62L74 66L66 56L50 71L34 56L26 66Z');
      facet('M52 22Q69 24 76 40L87 61L78 63Z');
      path('M14 46L24 33L34 38L28 52Z M86 46L76 33L66 38L72 52Z',body,3.3);
      line('M17 54L26 57M83 54L74 57M35 45H65',2.5);
      facet('M28 46L50 48L72 46L50 71Z',mask);
      eyes(54,1.06);
      path('M15 12Q28 31 50 31Q72 31 85 12C85 52 15 52 15 12Z',body,3.6);
      if (black) facet('M20 22Q50 48 80 22Q50 59 20 22Z','#adbed0');
      plinth(34);
      break;
  }
  // A fine light keyline protects the dark figures on Midnight and Walnut.
  const art = layers.join('\n');
  const rim = black ? '<g fill="#dce6f0" stroke="#dce6f0" stroke-width="7">' +
    layers.filter(s=>s.includes('stroke-width=') || s.startsWith('<g') || s==='</g>')
      .map(s=>s.replace(/ (fill|stroke|stroke-width)="[^"]*"/g,'')).join('') + '</g>' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round">
<title>Ninja · ${black ? 'Black' : 'White'} ${names[role]}</title>
${rim}
${art}
</svg>\n`;
}
