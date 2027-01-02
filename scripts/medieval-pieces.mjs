// Royal Guard. Each drawing is self-contained so the offline board, animated
// piece layer and gallery all use exactly the same artwork at any zoom level.
const roles = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };

export function medievalSvg(code) {
  if (!/^[wb][KQRBNP]$/.test(code)) throw new Error('Unknown Medieval piece ' + code);
  const dark = code[0] === 'b';
  const role = code[1];
  const ink = '#100e10', gold = '#f2c966', glint = '#fff2ad', brass = '#bd802f';
  const [light, body, half, shade] = dark
    ? ['#a5a5aa','#525258','#323135','#201f23']
    : ['#ffffff','#fff5e2','#e6d6c1','#bda992'];
  const art = [], rim = [];
  const shape = (d, fill=body, width=22, stroke=ink) => {
    art.push(`<path d="${d}" fill="${fill}"${width ? ` stroke="${stroke}" stroke-width="${width}"` : ''}/>`);
    if (dark && width && fill !== 'none') rim.push(`<path d="${d}" stroke-width="${width+23}"/>`);
  };
  const fill = (d, color=shade) => shape(d, color, 0);
  const line = (d, width=14, color=ink) => shape(d, 'none', width, color);
  function group(transform) {
    const tag = transform ? `<g transform="${transform}">` : '</g>';
    art.push(tag);
    rim.push(tag);
  }
  function star(x,y,r) {
    group(`translate(${x} ${y}) scale(${r/60})`);
    shape('M0 -60L19 -19L60 0L19 19L0 60L-19 19L-60 0L-19 -19Z',gold,13);
    fill('M0 -45V0H-45L-14 -14Z M0 0H45L14 14L0 45Z',glint);
    fill('M-45 0H0V45L-14 14Z',brass);
    group();
  }
  function base(width) {
    group(`translate(500 0) scale(${width/560} 1)`);
    shape('M-229 854Q-284 872 -277 949Q0 977 277 949Q284 872 229 854Z');
    fill('M-217 865Q-270 889 -266 939L-194 945Q-200 903 -158 877Z M216 865Q269 883 266 939L205 945Q205 899 166 873Z',half);
    fill('M-203 881Q-86 890 145 881L-170 901L-188 931Z',light);
    shape('M-223 843Q-166 812 -188 777Q-206 740 -166 740H166Q206 740 188 777Q166 812 223 843Z');
    fill('M-173 781H173L184 823L137 834L117 803Q0 810 -122 802L-149 830L-185 828Z',half);
    fill('M-174 767Q-172 749 -148 751H99L-141 768Z',light);
    shape('M-223 831Q0 848 223 831Q249 831 240 868Q0 889 -240 868Q-249 831 -223 831Z',gold,17);
    fill('M-228 841L-68 848L-128 862L-230 857Z',glint);
    fill('M175 844L225 841L231 860L151 865Z',brass);
    group();
  }
  switch (role) {
    case 'N':
      // Plate edges and bridle follow the original left-facing horse study.
      group('translate(39 54) scale(1.04)');
      shape('M343 184Q278 113 300 28L395 123Z');
      fill('M309 53L359 116L334 141Z',light);
      shape('M385 111Q467 -12 559 80Q520 80 497 104C575 91 603 147 636 106Q666 162 605 180C660 186 656 259 710 215Q738 277 660 293C742 346 723 413 688 440Q726 526 647 558L596 591L477 242Z');
      fill('M431 93Q477 39 537 73Q500 71 480 106Z M513 122C573 104 572 168 641 134Q612 186 553 155Z M578 199C633 180 654 276 709 239Q691 289 618 249Z M627 284Q704 315 703 386Q671 334 643 362Z M635 387Q691 443 664 524Q661 465 609 453Z',half);
      line('M605 180L572 172M660 293L615 271M688 440Q682 399 647 379M647 558Q672 522 657 492',12);
      shape('M321 556Q317 640 294 669H596Q581 634 627 575Z');
      fill('M310 628L553 580L582 660H375Z',shade);
      shape('M297 594L574 391L643 615Q590 622 461 667H299Q309 626 272 586Z');
      fill('M308 604L444 541L322 654Z M528 527L600 476L631 607L550 624Z',half);
      shape('M260 613Q331 517 398 435L588 308L636 472C571 552 388 536 260 613Z');
      fill('M318 571L396 466L476 432Q423 525 318 571Z M547 438L599 376L623 468L544 501Z',half);
      fill('M339 564Q389 539 494 527L370 563Z',light);
      shape('M323 489Q407 419 387 358L391 99Q576 132 623 354C546 433 424 412 323 489Z');
      fill('M360 460Q493 352 489 197Q542 341 417 432Z M478 154Q602 233 609 348L548 389Q567 242 478 154Z',half);
      fill('M386 446Q553 399 602 354L544 391Z',light);
      shape('M168 372L230 270L374 145L438 178Q494 325 376 375L296 407Q276 418 277 454Q276 476 238 484L200 473Q174 470 172 444Q149 402 168 372Z');
      fill('M255 467Q282 460 262 413L234 476Z M304 369Q386 309 416 209L432 251Q401 350 304 369Z',half);
      fill('M176 372L217 336L223 343L171 401Z',light);
      fill('M192 423Q187 395 210 388Q230 401 202 443Z M210 473Q232 471 258 419L236 477Z',ink);
      shape('M281 381L405 328L421 349L286 411Z',half,13);
      shape('M197 338L213 317Q272 333 312 402L294 414Q254 354 197 338Z',half,14);
      line('M215 328Q259 344 296 397',6,light);
      shape('M151 381Q230 269 211 219Q268 189 275 147L386 82Q456 126 464 238Q382 141 151 381Z',body,19);
      fill('M180 343Q236 251 222 225L271 184L245 240Z M286 157L362 110L275 206Z M394 126L451 213L392 187Z',half);
      fill('M224 224L282 187L240 228L233 255Z M242 274Q356 155 443 214Q358 175 242 274Z',light);
      shape('M363 16Q440 71 437 158Q352 161 363 16Z',body,19);
      fill('M375 46Q420 88 416 144L390 128Z',half);
      fill('M266 263Q321 248 365 221Q335 281 304 278L287 268L281 289Z',ink);
      fill('M299 260L344 241Q324 281 299 260Z','#fffaeb');
      fill('M309 255L325 249Q323 268 309 255Z',ink);
      line('M426 216Q435 249 419 317M432 320Q487 303 510 233',13);
      star(424,327,53);
      group();
      base(565);
      break;
    case 'P':
      shape('M357 743L396 578H604L643 743Z',half);
      shape('M311 676L391 545H609L689 676L500 740Z');
      fill('M321 672L407 568L370 690Z M593 567L674 672L626 690Z',half);
      shape('M296 632Q322 555 403 527H597Q678 555 704 632Q623 674 500 585Q377 674 296 632Z');
      fill('M315 629Q388 616 437 565L485 588Q375 652 315 629Z M525 587L580 564Q611 614 686 630Q617 649 525 587Z',half);
      star(500,643,54);
      shape('M319 411C319 179 681 179 681 411C681 624 319 624 319 411Z');
      fill('M332 418Q353 285 476 258Q392 287 378 406L401 505Q343 467 332 418Z',half);
      fill('M528 257Q671 286 670 417Q644 546 493 559Q589 542 614 416Q618 306 528 257Z');
      fill('M361 363Q379 286 468 260L415 303Z',light);
      shape('M477 376L473 250Q500 206 527 250L523 376Z',body,16);
      line('M496 253V349',10,light);
      line('M321 407Q500 345 679 407',16);
      shape('M370 417Q500 383 630 417L627 454Q500 440 373 454Z',ink,8);
      line('M439 483L441 511M500 477V527M561 483L559 511',22);
      line('M319 412L323 453 M681 412L677 453',38);
      line('M319 412L323 450 M681 412L677 450',12,light);
      base(495);
      break;
    case 'R':
      shape('M286 305H714L751 656Q781 718 671 760H329Q219 718 249 656Z');
      fill('M300 342L339 361L302 696L266 707Z M646 364L701 331L743 681L697 736L665 731Z',half);
      fill('M283 447L710 447L705 369L291 368Z',half);
      line('M280 465Q500 442 720 465M266 563Q500 542 734 563M252 666H748M371 461L367 550M630 461L634 550',15);
      shape('M247 315V172L353 150V219L433 213V143H567V213L647 219V150L753 172V315L697 366H303Z');
      fill('M257 185L302 174V313L257 315Z M654 163L742 181V310L685 290V224L655 216Z',half);
      fill('M266 320Q500 281 734 320L692 353H308Z');
      line('M253 318Q500 274 747 318',16);
      line('M265 236Q500 201 734 236',9,light);
      shape('M425 305H575V432L500 495L425 432Z',body,18);
      fill('M501 316H564V424L501 480Z',half);
      star(500,389,53);
      shape('M365 743V641C365 455 635 455 635 641V743Z',body,19);
      shape('M408 743V644C408 517 592 517 592 644V743Z',shade,18);
      line('M464 564V737M536 564V737M407 665H593',15);
      fill('M470 515H530L517 553H483Z',half);
      line('M468 517L481 552M532 517L519 552M368 632H406M632 632H594',13);
      base(604);
      break;
    case 'B':
      shape('M257 705L333 444L435 385H565L667 444L743 705L646 764H354Z');
      fill('M281 697L340 454L408 436L344 671L405 732Z M588 433L654 453L731 697L614 736L659 690Z',half);
      line('M420 475Q401 625 334 712 M578 470Q599 622 675 714',18);
      shape('M350 257Q386 172 500 74Q581 131 598 179L492 287L623 213L650 260L598 406H402Z');
      fill('M500 91Q410 172 365 258L406 363L423 293L394 256Z',light);
      fill('M514 100L583 176L532 229Z M564 259L615 229L637 261L590 388H536Z',half);
      line('M497 287L603 183',20);
      if (dark) line('M481 280L578 188',14,light);
      shape('M392 379Q500 345 608 379L598 426Q500 401 402 426Z',body,18);
      shape('M275 545Q337 414 500 537Q663 414 725 545Q629 513 500 590Q371 513 275 545Z');
      shape('M237 718L274 606Q455 550 641 422L723 504Q488 667 237 718Z');
      fill('M265 697L288 614L351 591Z M598 465L638 438L705 502L661 529Z',half);
      star(503,564,56);
      base(557);
      break;
    case 'Q':
    case 'K': {
      const king = role === 'K';
      // Mantle, breastplate and pauldrons share a family outline.
      shape('M260 708Q310 572 287 482L409 344H591L713 482Q690 572 740 708L638 766H362Z',half);
      shape('M331 730L380 507H620L669 730L622 763H378Z');
      shape('M323 638Q382 575 371 472L500 422L629 472Q618 575 677 638L500 708Z');
      fill('M500 442L613 486L658 632L500 694Z',half);
      line('M500 548V689',9,shade);
      for (const side of [1,-1]) {
        group(`translate(500 0) scale(${side} 1)`);
        shape(king ? 'M120 427L251 442L332 708L168 671Z' : 'M119 433L222 446Q195 570 257 691Q108 641 119 433Z');
        fill(king ? 'M168 468L234 485L310 688L225 640Z' : 'M140 484L184 485Q187 622 232 671Q146 620 140 484Z',half);
        group();
      }
      shape('M369 458L500 406L631 458L598 523L500 608L402 523Z',body,18);
      fill('M500 428L616 462L588 518L500 591Z',half);
      shape('M221 511Q253 397 379 382L500 428L621 382Q747 397 779 511Q658 565 500 434Q342 565 221 511Z');
      fill('M244 505Q354 492 409 416L461 431Q333 538 244 505Z M546 435L585 413Q658 494 753 505Q646 537 546 435Z',half);
      if (king) {
        shape('M229 441Q359 295 500 407Q641 295 771 441Q611 406 500 460Q389 406 229 441Z',body,18);
        shape('M465 179L474 120L407 135V72L474 85L464 30H536L526 85L593 72V135L526 120L535 179Z',body,20);
        fill('M498 41H523L513 97L581 86V105H498Z',light);
        shape('M320 320C163 167 318 90 500 169C682 90 837 167 680 320L500 378Z');
        shape('M363 305C273 176 390 150 500 184C610 150 727 176 637 305Z',shade,18);
        shape('M386 290Q376 179 500 179Q624 179 614 290Z',body,14);
        fill('M537 197Q622 224 599 275H557Z',half);
        shape('M466 166Q500 140 534 166L528 306H472Z',body,15);
        line('M497 180V256',10,light);
      } else {
        shape('M316 338L237 155Q332 230 350 226L352 104L446 204L500 72L554 204L648 104L650 226Q668 230 763 155L684 338Z');
        fill('M254 179L328 232L393 303L327 320Z M640 153L641 244L576 302H523Z M744 182L681 312L617 302Z',half);
        for (const [x,y] of [[237,155],[352,104],[500,72],[648,104],[763,155]]) {
          group(`translate(${x} ${y})`);
          shape('M-33 0A33 33 0 1 0 33 0A33 33 0 1 0 -33 0Z',body,17);
          fill('M-23 1Q-16 -29 11 -19Q-9 -17 -23 1Z',light);
          group();
        }
      }
      shape('M341 354Q500 312 659 354L694 394Q574 389 500 467Q426 389 306 394Z',body,19);
      fill('M397 361H603L500 440Z',half);
      shape('M305 308Q500 255 695 308L679 375Q500 334 321 375Z');
      fill('M322 317Q487 275 646 307Q429 303 333 346Z',light);
      star(500,king ? 299 : 272,king ? 62 : 73);
      star(500,504,54);
      base(king ? 655 : 598);
      break;
    }
  }
  const edge = dark ? '<g fill="#dedbd1" stroke="#dedbd1">' + rim.join('') + '</g>' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" stroke-linejoin="round" stroke-linecap="round">
<title>Medieval · ${dark ? 'Black' : 'White'} ${roles[role]}</title>
${edge}
${art.join('\n')}
</svg>\n`;
}
