export interface Segment { text: string; color: string | null; bold: boolean; italic: boolean; underlined: boolean; strikethrough: boolean; obfuscated: boolean }
export interface Options { prefix?: '§' | '&' }
export function parse(text: string, options?: Options): Segment[];
export function strip(text: string, options?: Options): string;
export function toHtml(text: string, options?: Options): string;
export function toAnsi(text: string, options?: Options): string;
export function gradient(text: string, from: string, to: string, options?: Options): string;
export const COLORS: Record<string, [name: string, hex: string, ansi: number]>;
