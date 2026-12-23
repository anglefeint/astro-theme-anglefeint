export function lampStrength(x: number, y: number, width: number, height: number) {
  const sceneHeight = Math.max(height, width / 2);
  const dx = (x - width) / sceneHeight + 0.073;
  const dy = (y - height * 0.8) / sceneHeight;
  return Math.max(0, 1 - (dx * dx + dy * dy) / 0.22) ** 2;
}

export function lensLight(x: number, y: number, photo: HTMLImageElement, dark: boolean) {
  if (dark) {
    return { rim: '#83f5ff', glint: '#efffff', strength: 0 };
  }
  const strength = lampStrength(x, y, photo.naturalWidth, photo.naturalHeight);
  return {
    rim: strength > 0.25 ? '#ffb551' : x > photo.naturalWidth * 0.65 ? '#ffd5a5' : '#a4e9ed',
    glint: strength > 0.25 ? '#fff1b2' : '#eefaff',
    strength,
  };
}
