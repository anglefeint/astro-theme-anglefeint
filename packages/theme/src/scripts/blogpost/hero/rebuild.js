export function rebuild({ stack, animate }) {
  // Reveal the original picture along two wavefronts without cloning image pixels.
  const grid = document.createElement('div');
  grid.className = 'hero-rebuild';
  grid.setAttribute('aria-hidden', 'true');
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 8; x++) {
      const cell = document.createElement('span');
      grid.append(cell);
      const distance = Math.min(Math.hypot(x - 1, y - 2), Math.hypot(x - 6, y - 1) + 0.85);
      const delay = distance * 280 + ((x * 3 + y * 7) % 5) * 34;
      animate(
        cell,
        [
          { opacity: 1, transform: 'scale(1.02)' },
          { opacity: 0.93, backgroundColor: '#428eae', offset: 0.26 },
          { opacity: 0, transform: 'scale(.15)' },
        ],
        460,
        delay,
        'ease-out'
      );
    }
  }
  stack.append(grid);
  return () => grid.remove();
}
