/* A link that stays inside the React app when the target page is already
   in React, and loads the plain HTML page otherwise. Hrefs are written from
   the site root, as on the plain pages (index.html, va/asana.html). */
import { Link } from 'react-router-dom';
import { isReactPage } from '../lib/pages.js';

export default function A({ href, children, ...rest }) {
  if (href && isReactPage(href)) return <Link to={'/' + href.replace(/^\//, '')} {...rest}>{children}</Link>;
  const abs = href && !/^(https?:|mailto:|tel:|#|\/)/.test(href) ? '/' + href : href;
  return <a href={abs} {...rest}>{children}</a>;
}
