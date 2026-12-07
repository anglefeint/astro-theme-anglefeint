export type WhiteRabbitMode = 'scatter' | 'rain' | 'rebuild' | 'scan';

export interface WhiteRabbitController {
  start(): void;
  resume(): void;
  pause(): void;
  reset(): void;
  dispose(): void;
}

/**
 * Binds without acquiring Canvas resources; the first eligible trigger prepares them.
 * Unavailable Canvas keeps the SVG fallback. The caller owns page lifecycle.
 */
export function mountWhiteRabbit(
  trigger: Element | null,
  element: Element | null,
  options?: { mode?: WhiteRabbitMode }
): WhiteRabbitController | undefined;
