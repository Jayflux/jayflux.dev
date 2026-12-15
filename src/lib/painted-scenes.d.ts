export type PaintedSceneName = "hero" | "footer" | "pagoda" | "vault" | "desk" | "viaduct";

/** Paint and animate a scene into a canvas. Returns a cleanup function. */
export function mountPaintedScene(canvas: HTMLCanvasElement, name: PaintedSceneName): () => void;

/** Switch every mounted scene to night (dark) or day (light). The first call snaps; later calls fade over 1.6 s. */
export function setPaintedTheme(dark: boolean): void;
