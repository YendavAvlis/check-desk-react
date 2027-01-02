// Original Barbarian set. Shared fur mantle, bronze clasp and carved plinth.
const roles = {P:'pawn', N:'knight', B:'bishop', R:'rook', Q:'queen', K:'king'};
export function barbarianSvg(code) {
  if (!/^[wb][PNBRQK]$/.test(code)) throw new Error('Unknown Barbarian piece ' + code);
  const black = code[0] === 'b', role = code[1];
  const ink = '#140f11', bronze = '#dc8438', shine = '#ffcd78';
  const [bone, shadow, edge, fur, under] = black
    ? ['#32343e','#191923','#848899','#403536','#211c24']
    : ['#fff4d9','#ceaf8d','#ffffff','#a68369','#634638'];
  const art = [], outline = [];
  function path(d, fill=bone, width=3) {
    art.push(`<path d="${d}" fill="${fill}"${width ? ` stroke="${ink}" stroke-width="${width}"` : ''}/>`);
    if (fill !== 'none' && width) outline.push(`<path d="${d}"/>`);
  }
  const facet = (d, fill=shadow) => path(d,fill,0);
  const line = (d,w=2) => path(d,'none',w);
  function pin(x,y,r=2) {
    art.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${shine}" stroke="${ink}" stroke-width="1.5"/>`);
  }
  const king = role==='K';
  path('M28 80L33 55H67L72 80Z');
  facet('M35 58L64 62L69 79H61L56 68L39 78L43 66L31 78Z');
  path('M22 61L21 74L28 71L28 79L45 69L50 75L55 69L72 79L72 71L79 74L78 61L50 55Z',under);
  path('M50 48Q30 45 16 54L22 55L12 65L22 62L19 71L32 64L30 69L50 64L70 69L68 64L81 71L78 62L88 65L78 55L84 54Q70 45 50 48Z',fur);
  facet('M17 62L32 53L27 58L43 55L23 60Z M58 54L76 58L72 54L83 62L72 60L75 65Z',under);
  switch(role) {
    case 'P':
    case 'K': {
      if (king) {
        for (const mirror of [false,true]) {
          const horn = d=>mirror ? d.replace(/(\d+) (\d+)/g,(_,x,y)=>(100-Number(x))+' '+y) : d;
          path(horn('M37 32C17 34 11 24 28 8C1 16 1 45 34 46Z'));
          facet(horn('M10 26Q15 37 33 37L31 44Q12 41 10 26Z'));
          line(horn('M12 35L18 29M21 42L24 34'),1.6);
        }
        path('M45 23L46 14L39 15V8L46 9L45 3H55L54 9L61 8V15L54 14L55 23Z',bronze,2.5);
      }
      path('M29 49L31 35C31 11 69 11 69 35L71 49L50 61Z');
      facet('M34 32Q35 23 47 20L39 31Z',edge);
      facet('M54 20Q64 23 67 35L69 48L63 51L59 38Z');
      facet('M32 36L68 36L58 43V56L50 61L42 56V43Z',ink);
      path('M28 38L29 31L46 29V17H54V29L71 31L72 38L54 36V52H46V36Z',bronze,2.4);
      facet('M48 19H50V34L31 35L32 33L48 31Z M48 35H50V50H48Z',shine);
      pin(50,33); pin(36,34,1.4);pin(64,34,1.4);
      break;
    }
    case 'N':
      path('M46 50L37 45L14 54L21 42L9 44L21 30L11 30L27 20L18 15L38 14L29 6L51 12L51 6L69 24Z');
      facet('M19 47L36 32L22 37L37 24L26 26L43 17L35 16L54 17L42 47Z',ink);
      facet('M21 27L37 18L25 17L42 16Z',edge);
      path('M32 48Q31 27 48 20L47 10L61 19L69 12L70 25L90 36L87 46L80 45L83 51L76 53L67 46L56 43L67 53L53 60L44 53L45 56Z');
      facet('M37 48L44 32L44 45L55 56L50 42L65 53L53 58Z M64 39L80 42L76 46Z');
      facet('M58 24L73 30L66 33Z M82 36L86 38L86 41Z M75 43L86 44L79 48Z',ink);
      path('M47 20L51 20L48 31L65 40L76 29L80 32L67 46L43 34Z',bronze,2);
      pin(47,32,3);pin(65,42,3);
      break;
    case 'B':
      path('M50 7L66 29L71 40L80 48L62 60L50 64L36 56L21 48L29 38L34 26Z');
      facet('M50 12L64 30L65 38L55 34Z M33 38L49 16L47 24Z',black ? edge : shadow);
      facet('M29 51L61 37L73 48L50 61Z',ink);
      facet('M34 42L57 22L54 29L40 40Z',black ? '#ede2cf' : ink);
      break;
    case 'R':
      path('M24 50L22 24L30 12L37 22L41 22L50 9L59 22L63 22L70 12L78 24L76 50L50 62Z');
      facet('M25 25L30 16L30 48L25 49Z M42 24L50 13L50 55L44 51Z M64 24L70 16V50L64 53Z',black ? edge : shadow);
      line('M38 22L39 51M62 22L61 51M29 40L30 51M70 40L69 51',2.4);
      path('M20 32Q50 22 80 32V42Q50 33 20 42Z',bronze);
      for(const x of [29,50,71]) pin(x,x===50?32:35,2.4);
      break;
    case 'Q':
      path('M32 50L28 37L12 16L30 29L28 11L43 28L50 5L57 28L72 11L70 29L88 16L72 37L68 50L50 61Z');
      facet('M50 10L56 31L50 35Z M34 21L43 31L36 32Z M66 20L64 32L57 31Z M36 42L43 45L50 59L35 49Z M62 42L68 42L66 49L55 55Z',shadow);
      path('M27 35Q50 27 73 35L70 44Q50 38 30 44Z',bronze);
      pin(50,36,2.6);pin(36,38);pin(64,38);
      break;
  }
  path('M50 56L58 65L50 76L42 65Z',bronze,2.6);
  facet('M50 59V65H44Z M50 65H56L50 73Z',shine);
  path('M29 79H71L82 90V96H18V90Z');
  facet('M20 90H80V94H20Z M62 81H70L78 89H69Z');
  line('M24 85H76',2.5);
  facet('M29 85H39L34 91Z M45 85H55L50 91Z M61 85H71L66 91Z',ink);
  const scale = role==='P' ? .81 : king ? 1 : .965;
  const rim = black ? '<g stroke="#e8dbc9" stroke-width="5.5" fill="#e8dbc9">'+outline.join('')+'</g>' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round">
<title>Barbarian · ${black?'Black':'White'} ${roles[role]}</title>
<g transform="translate(${50*(1-scale)} ${96*(1-scale)}) scale(${scale})">${rim}
${art.join('\n')}
</g></svg>\n`;
}
