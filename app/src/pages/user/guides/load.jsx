/* The AI Lab guides, one page each: the generated markup of the guide in
   the guide layout (parts.jsx). Each loads on demand, like every page. */
import { lazy } from 'react';

const GEN = import.meta.glob('./*.gen.jsx');

export const GUIDES = ['blog-post-with-claude', 'caption-signoff-generator', 'chatgpt-ads-agent', 'chatgpt-ads-targeting-playbook',
  'crm-health-call-list', 'heygen-hook-writer', 'hyperlocal-market-emails', 'persuasion-skill-claude', 'review-interview-bot', 'room-to-reel-video'];

export function guide(name) {
  return lazy(() => Promise.all([GEN['./' + name + '.gen.jsx'](), import('./parts.jsx')])
    .then(([gen, parts]) => ({ default: function Guide() { return <parts.default gen={gen} />; } })));
}
