// Touchscreens and trackpads use the browser's native scrolling and momentum.
// Only capture a mouse after it moves sideways, so ordinary links still work.
export function draggableStrip(track: HTMLElement) {
  let drag: { id: number; x: number; y: number; left: number } | undefined;
  let moved = false;
  track.addEventListener('dragstart', e => e.preventDefault());
  track.addEventListener('pointerdown', e => {
    moved = false;
    if (e.pointerType === 'touch' || e.button !== 0 || !e.isPrimary) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: track.scrollLeft };
  });
  track.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || !(e.buttons & 1)) return;
    const dx = drag.x - e.clientX;
    if (!moved) {
      if (Math.abs(dx) < Math.max(5, Math.abs(drag.y - e.clientY))) return;
      moved = true;
      track.setPointerCapture(e.pointerId);
      track.classList.add('dragging');
    }
    track.scrollLeft = drag.left + dx;
  });
  const release = () => {
    drag = undefined;
    track.classList.remove('dragging');
  };
  track.addEventListener('lostpointercapture', release);
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('click', e => {
    if (moved && e.detail) {
      e.preventDefault();
      e.stopImmediatePropagation();
      moved = false;
    }
  }, true);
  track.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const node = e.target as HTMLElement;
    const next = e.key === 'ArrowRight' ? node.nextElementSibling : node.previousElementSibling;
    if (next instanceof HTMLElement) next.focus();
  });
}
