export interface RainLighting {
  lit: HTMLImageElement;
  dark?: HTMLImageElement;
  sample?: () => number;
  warmth?: (x: number, y: number, width: number, height: number) => number;
  lensLight?: (
    x: number,
    y: number,
    photo: HTMLImageElement,
    dark: boolean
  ) => {
    rim: string;
    glint: string;
    strength: number;
  };
}
