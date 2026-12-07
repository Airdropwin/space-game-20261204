export function attachInput(canvas, renderer, world, actions) {
  let dragging = false;
  let pointer = null;
  function setAim(event) {
    const pixel = renderer.point(event); const at = renderer.toWorld(pixel); pointer = at;
    if (dragging && !world.state.launched) {
      const dx = at.x - world.state.x; const dy = at.y - world.state.y; world.state.angle = Math.atan2(dy, dx);
    }
  }
  canvas.addEventListener('pointerdown', (event) => {
    setAim(event);
    if (world.state.launched) { if (Math.hypot(pointer.x - world.state.x, pointer.y - world.state.y) > 48) actions.burnTarget = pointer; return; }
    const ship = world.state; if (Math.hypot(pointer.x - ship.x, pointer.y - ship.y) < 74) dragging = true;
  });
  canvas.addEventListener('pointermove', setAim);
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') { if (!world.state.launched) world.state.angle -= .065; event.preventDefault(); }
    if (event.code === 'ArrowRight' || event.code === 'KeyD') { if (!world.state.launched) world.state.angle += .065; event.preventDefault(); }
    if (event.code === 'ArrowUp' && !world.state.launched) { world.state.power = Math.min(100, world.state.power + 5); actions.syncPower(); event.preventDefault(); }
    if (event.code === 'ArrowDown' && !world.state.launched) { world.state.power = Math.max(30, world.state.power - 5); actions.syncPower(); event.preventDefault(); }
    if ((event.code === 'Space' || event.code === 'Enter') && !event.repeat) { actions.launch(); event.preventDefault(); }
    if (event.code === 'KeyB' && !event.repeat) { const target = pointer || { x: world.state.x + 120, y: world.state.y - 80 }; actions.burn(target); }
  });
  return { get pointer() { return pointer; }, updatePointer(event) { setAim(event); } };
}
