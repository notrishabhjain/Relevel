export interface ThemeOptions { /** Give the greys a touch of the colour. Default: true */ tint?: boolean; /** A font stack for the whole system */ font?: string }
export interface Measured { name: string; ratio: number; need: number; ok: boolean }
/** One colour in; a style sheet for light and dark, the values, and the measured contrast out. */
export function theme(colour: string, options?: ThemeOptions): { css: string; report: Measured[]; light: Record<string, string>; dark: Record<string, string> };
export function contrast(a: string, b: string): number;
export function toLch(hex: string): [number, number, number];
export function toHex(lch: [number, number, number]): string;
