/* Development twin of ./jsx-runtime.js (see there). */
import { jsxDEV as rjsxDEV, Fragment } from 'react/jsx-dev-runtime';
import { mergeText } from './jsx-runtime.js';

export function jsxDEV(type, props, key, isStatic, source, self) {
  if (isStatic && props && Array.isArray(props.children)) {
    const merged = mergeText(props.children);
    if (merged !== props.children) props = { ...props, children: merged };
  }
  return rjsxDEV(type, props, key, isStatic, source, self);
}
export { Fragment };
