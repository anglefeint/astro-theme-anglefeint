export function powerOn({ stack, beam, animate }, duration = 630) {
  animate(
    stack,
    [
      { transform: 'scale(.08,.008)', opacity: 0.45 },
      { transform: 'scale(1,.012)', opacity: 1, offset: 0.32 },
      { transform: 'scale(1,1.02)', offset: 0.85 },
      { transform: 'none' },
    ],
    duration,
    0,
    'ease-out'
  );
  animate(beam, { transform: ['translateY(50%)', 'translateY(50%)'], opacity: [1, 0] }, 300);
}
