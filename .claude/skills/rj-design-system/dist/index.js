/*! RJ design system 3.2.0. Inter: SIL Open Font License. Icons: Lucide, ISC licence. */
import './rj.js';
/* on a server there is no page: every call does nothing there */
const none = () => {}, RJ = globalThis.RJ || { init: none, watch: none, toast: none, fieldError: none, clearError: none, show: none, tour: none, say: none, look: none };
export default RJ;
export const { init, watch, toast, fieldError, clearError, show, tour, say, look } = RJ;
