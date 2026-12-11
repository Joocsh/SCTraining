/* ══════════════════════════════════════════════════════════
   When each part of the AppFolio screen is drawn again.

   The plain page painted each region with innerHTML from its own function
   (afRenderRoot, afRenderSidebar, afRenderRail, ...) and only when that
   function ran. Here that function builds the region's JSX at the same
   moment and keeps it in `regions`; the region's version number goes up and
   the page draws that region again from scratch (keyed by the number). Other
   regions are not touched. redraw() commits at once, as innerHTML did, so
   code that reads the page right after a render call finds it there.
   ══════════════════════════════════════════════════════════ */
export const V = {};

/* what each region shows, as its render function last built it */
export const regions = {
  root: null, sidebar: null, subnav: null, rail: null, strip: null, mode: null, banner: null,
  search: null, ask: null, modal: null, confirm: null, tour: null, selftest: null
};

let commit = null;
/* set by the page while it is on screen */
export function setCommit(fn) { commit = fn; }

export function redraw(...names) {
  names.forEach((r) => { V[r] = (V[r] || 0) + 1; });
  if (commit) commit();
}
