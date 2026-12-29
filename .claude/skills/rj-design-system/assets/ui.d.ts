/** RJ design system. In a browser all of these also hang on `window.RJ`. On a server they do nothing. */
export interface ToastAction { label: string; run: () => void }
export interface TourStep { /** a selector */ at: string; text: string }
export interface Look {
  colour: '' | 'indigo' | 'blue' | 'teal' | 'green' | 'graphite'; text: '' | 'small' | 'large' | 'xlarge'; space: '' | 'roomy';
  spacing: '' | 'wide'; contrast: '' | 'more'; links: '' | 'line'; motion: '' | 'off';
}
export interface RJ {
  /** Wires up every part inside `element`, or in the whole page. Safe to call again. */
  init(element?: Element): void;
  /** Wires up parts by itself whenever they are added to the page: call it once in React, Vue, Angular or Svelte. */
  watch(): void;
  /** A short message at the bottom; with an action it stays for ten seconds. */
  toast(text: string, action?: ToastAction): void;
  /** Says what is wrong beside a field, until the field changes. */
  fieldError(field: HTMLElement, text: string, quiet?: boolean): void;
  clearError(field: HTMLElement): void;
  /** Opens the tab, pane, view or fold an element is in. Returns the element. */
  show(id: string): HTMLElement | null | undefined;
  /** Points at one thing after another. */
  tour(steps: TourStep[]): void;
  /** Tells a screen reader something that can only be seen. */
  say(text: string): void;
  /** What the person chose, and with an argument a new choice. An empty string is the usual look: plum, medium, compact. Needs look.css. */
  look(change?: Partial<Look>): Look;
}
declare const rj: RJ;
export default rj;
export const init: RJ['init'], watch: RJ['watch'], toast: RJ['toast'], fieldError: RJ['fieldError'], clearError: RJ['clearError'], show: RJ['show'], tour: RJ['tour'], say: RJ['say'], look: RJ['look'];

/** What the parts tell your code: `element.addEventListener('rj-sort', (e) => e.detail.column)`. All of them bubble. */
export interface RJEvents {
  'rj-pick': CustomEvent; 'rj-remove': CustomEvent<string>; 'rj-dismiss': CustomEvent; 'rj-view': CustomEvent<string>;
  'rj-date': CustomEvent<{ from: string; to?: string }>; 'rj-page': CustomEvent<number>; 'rj-sort': CustomEvent<{ column: string }>; 'rj-select': CustomEvent;
  'rj-save': CustomEvent<string>; 'rj-sign': CustomEvent<boolean>; 'rj-order': CustomEvent; 'rj-answer': CustomEvent<string>; 'rj-consent': CustomEvent<string>;
  'rj-read': CustomEvent; 'rj-toggle': CustomEvent; 'rj-undo': CustomEvent; 'rj-stay': CustomEvent; 'rj-timeout': CustomEvent;
}
declare global { interface Window { RJ: RJ } interface HTMLElementEventMap extends RJEvents {} interface DocumentEventMap extends RJEvents {} }
