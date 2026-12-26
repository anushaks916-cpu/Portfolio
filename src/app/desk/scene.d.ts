export function createScene(
  canvas: HTMLCanvasElement,
  onReady: () => void,
): { start: Promise<void>; destroy(): void };
