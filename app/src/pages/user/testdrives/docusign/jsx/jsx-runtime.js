/* The JSX runtime of the DocuSign files (named by the @jsxImportSource line at the
   top of each). It is React's, with one change: text written next to text, such as
   `Date: {label}`, becomes ONE text node, as it was in the page's HTML strings.
   React would make two, and the browser shapes each on its own, so a pair of
   letters across the join (kerning) can come out a pixel wider or narrower than
   the plain page. Merged children keep their places (the slots they leave are
   empty), so the elements around them are matched as before when drawn again. */
import { jsx as rjsx, jsxs as rjsxs, Fragment } from 'react/jsx-runtime';

export function mergeText(children) {
  if (!Array.isArray(children)) return children;
  let out = null;
  let at = -1;        /* where the current run of text is */
  for (let i = 0; i < children.length; i++) {
    const c = children[i];
    const text = typeof c === 'string' || typeof c === 'number';
    const empty = c == null || typeof c === 'boolean' || c === '';
    if (text) {
      if (at >= 0) {
        if (!out) out = children.slice();
        out[at] = String(out[at]) + String(c);
        out[i] = null;
      } else at = i;
    } else if (!empty) at = -1;
  }
  return out || children;
}

function fix(props) {
  if (props && Array.isArray(props.children)) {
    const merged = mergeText(props.children);
    if (merged !== props.children) return { ...props, children: merged };
  }
  return props;
}

export function jsx(type, props, key) { return rjsx(type, props, key); }
export function jsxs(type, props, key) { return rjsxs(type, fix(props), key); }
export { Fragment };
