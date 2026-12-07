// Mouse and keyboard, turned into a few game intents: point, click, cancel, cycle hotspots,
// pick an inventory slot, hint, mute and hold-to-reveal. Positions come back in logical pixels.
export function createInput(canvas, toLogical, on) {
  canvas.addEventListener('pointermove', (e) => on.point(...toLogical(e.clientX, e.clientY)));
  canvas.addEventListener('pointerdown', (e) => {
    const [x, y] = toLogical(e.clientX, e.clientY);
    on.point(x, y);
    if (e.button === 2) on.cancel();
    else if (e.button === 0) on.click(x, y);
  });
  canvas.addEventListener('pointerleave', () => on.leave());
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const keys = {
    Tab: 'next', ArrowRight: 'next', ArrowDown: 'next', ArrowLeft: 'prev', ArrowUp: 'prev',
    Enter: 'use', KeyE: 'use', Escape: 'cancel', KeyH: 'hint', KeyM: 'mute', Space: 'reveal',
  };
  window.addEventListener('keydown', (e) => {
    const digit = /^Digit([1-6])$/.exec(e.code);
    const act = digit ? 'slot' : keys[e.code];
    if (!act) return;
    e.preventDefault();
    if (act === 'next' || act === 'prev') on.cycle(act === 'next' && !e.shiftKey ? 1 : -1);
    else if (act === 'slot') on.slot(Number(digit[1]) - 1);
    else if (act === 'reveal') on.reveal(true, e.repeat);
    else if (!e.repeat) on[act]();
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') on.reveal(false); });
}
