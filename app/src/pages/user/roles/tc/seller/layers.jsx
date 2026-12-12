/* ══════════════════════════════════════════════════════════
   What the California seller case draws: a step (its builder, run each
   time the step is drawn; the parts keep their state in C.u) and the
   layers it appended to <body> — the Mail app, the side-by-side reader,
   the new-mail toasts, the contact suggestions, the developer-mode toast
   and the zipForm dialogs moved to <body>.
   ══════════════════════════════════════════════════════════ */
import { H } from '../../engine.jsx';
import { MailApp, MailDock, MailToasts } from './mail.jsx';
import { ContactDrop } from './widgets.jsx';

export const makeStep = (n) => function SellerStep({ E }) {
  const C = E.seller;
  return C ? C.builders[n]() : null;
};

export function SellerLayer({ id, E }) {
  if (id === 'tc-dev-toast') {
    const T = E.g.tcDevToast;
    return T ? <div id="tc-dev-toast" className={T.cls} dangerouslySetInnerHTML={H(T.html)} /> : null;
  }
  const C = (E.sellerLayers && E.sellerLayers[id]) || E.seller;
  if (!C) return null;
  if (id === 'tc-mail-app') return <MailApp C={C} />;
  if (id === 'tc-mail-dock') return <MailDock C={C} />;
  if (id === 'tc-mail-toasts') return <MailToasts C={C} />;
  if (id.indexOf('seller-drop:') === 0) return <ContactDrop C={C} />;
  if (id.indexOf('zfo:') === 0) return <C.ZfLayer domId={id.slice(4)} />;
  return null;
}
