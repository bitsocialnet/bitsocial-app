declare module '*.png' {
  const url: string;
  export default url;
}
declare module '*.css';
declare const OUTLINES: Record<string, string>;
declare const PROGRAMS: Record<import('./model').Kind, string>;
declare const APP_CSS: string;
