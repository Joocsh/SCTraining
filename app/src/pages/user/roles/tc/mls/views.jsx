/* ══════════════════════════════════════════════════════════
   MLS Practice: what the panel's views show. The listing cards of a
   state (mlsSelectState), the property briefing (mlsShowPropDetail), the
   form's sidebar and the form itself, all ten sections of the state
   (mlsRenderVA / mlsRenderGeneric for Texas and New York / mlsRenderCA).
   ══════════════════════════════════════════════════════════ */
import { memo } from 'react';
import { cx } from '../../engine.jsx';
import { MLS_PROPS, PROP_IMAGES, PROP_DOCS, VA_SECTIONS, VA_SECTION_LABELS, CA_SECTIONS, CA_SECTION_LABELS } from './data.js';
import { Editor, Photos, Rooms } from './fields.jsx';
import { reinGuide, reinAgent, reinLocation, reinProperty, reinFeatures, reinRooms, reinMarketing, reinFinancial } from './va.jsx';
import { vaStatus, vaProperty, vaFeatures, txAgent, txLocation, txMarketing, txFinancial, nyAgent, nyLocation, nyMarketing, nyFinancial } from './txny.jsx';
import { caAddress, caLocation, caStructure, caLand, caInterior, caExterior, caRemarks, caParking, caCommunity, caAdu } from './ca.jsx';

/* ── the listing cards of a state ── */
export function PropGrid({ A, stateKey }) {
  return (MLS_PROPS[stateKey] || []).map((p) => (
    <div key={p.id} className={cx('mls-prop-card', !p.active && 'inactive')} style={PROP_IMAGES[p.id] ? { backgroundImage: "url('" + PROP_IMAGES[p.id] + "')" } : undefined}
      onClick={p.active ? () => A.mlsShowPropDetail(p.id) : undefined}>
      <div className="mls-prop-inner">
        <div className="mls-prop-addr">{p.addr}</div>
        <div className="mls-prop-city">{p.city}</div>
        <div className="mls-prop-type">{p.type}</div>
        <div className="mls-prop-price">{p.price}</div>
      </div>
    </div>
  ));
}

/* ── the property briefing: its documents, then Begin MLS Entry ── */
const S = {
  row: { display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 0', borderBottom: '1px solid #f0f4f8' },
  icon: { flexShrink: '0', width: '40px', height: '40px', borderRadius: '10px', background: '#f4f8fb', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: '13.5px', fontWeight: '700', color: '#0a2647', lineHeight: '1.3' },
  sub: { fontSize: '12px', color: '#8fa3b8', marginTop: '3px', lineHeight: '1.5' },
  dl: { flexShrink: '0', fontSize: '12.5px', fontWeight: '700', color: '#0fa6b6', textDecoration: 'none', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px' },
  kicker: { fontSize: '11px', fontWeight: '700', letterSpacing: '.8px', textTransform: 'uppercase', color: '#8fa3b8', marginBottom: '6px' },
  addr: { fontSize: '24px', fontWeight: '900', color: '#0a2647', lineHeight: '1.2', marginBottom: '4px' },
  begin: { display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#0a2647', color: '#fff', fontWeight: '700', fontSize: '14px', border: 'none', borderRadius: '10px', padding: '13px 28px', cursor: 'pointer', letterSpacing: '.1px', transition: 'opacity .15s' }
};
export function Detail({ A, M }) {
  const { key, id } = M.detail;
  const prop = (MLS_PROPS[key] || []).find((p) => p.id === id);
  const docs = PROP_DOCS[id] || [];
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 0 40px' }}>
      <div style={{ marginBottom: '28px' }}>
        <div style={S.kicker}>{prop ? prop.city : ''}</div>
        <div style={S.addr}>{prop ? prop.addr : id}</div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#8fa3b8' }}>{prop ? prop.type : ''}</span>
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#0a2647' }}>{prop ? prop.price : ''}</span>
        </div>
      </div>
      <div style={{ width: '40px', height: '2px', background: '#17c3d4', marginBottom: '24px', borderRadius: '2px' }}></div>
      {docs.length > 0 ? (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '.8px', color: '#8fa3b8', marginBottom: '4px' }}>Reference Documents</div>
          <div style={{ background: '#fff', border: '1.5px solid #e8eef5', borderRadius: '14px', padding: '0 20px' }}>
            {docs.map((d) => (
              <div style={S.row} key={d.file}>
                <div style={S.icon}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0fa6b6" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                </div>
                <div style={{ flex: '1', minWidth: '0' }}>
                  <div style={S.label}>{d.label}</div>
                  <div style={S.sub}>{d.sub}</div>
                </div>
                <a href={d.file} download style={S.dl}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                  {' '}Download{' '}
                </a>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {docs.length === 0 ? <p style={{ color: '#8fa3b8', fontSize: '13px' }}>No additional documents for this property.</p> : null}
      <p style={{ fontSize: '13px', color: '#8fa3b8', lineHeight: '1.7', margin: '0 0 24px' }}>Download the documents above before you start. The MLS form will open blank. Fill it in using the documents as your reference.</p>
      <button type="button" onClick={() => A.mlsSelectProp(id)} style={{ ...S.begin, opacity: M.beginHover ? '.85' : '1' }}
        onMouseOver={() => A.mlsBeginHover(true)} onMouseOut={() => A.mlsBeginHover(false)}>
        {'Begin MLS Entry '}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
      </button>
    </div>
  );
}

/* ── the sidebar: one button per section ── */
export function Sidebar({ A, M }) {
  const f = M.form;
  if (!f) return null;
  if (f.key === 'ca') {
    return (
      <>
        <div className="rein-sidebar-head">CRMLS &mdash; SFR</div>
        {CA_SECTIONS.map((s) => <button type="button" key={s} className={cx('rein-sidebar-item', M.spy === s && 'active')} id={'rein-nav-' + s} onClick={() => A.mlsScrollTo(s)}>{CA_SECTION_LABELS[s]}</button>)}
      </>
    );
  }
  return (
    <>
      <div className="rein-sidebar-head">Residential</div>
      {VA_SECTIONS.map((s) => (
        <button type="button" key={s} className={cx('rein-sidebar-item', M.spy === s && 'active')} id={'rein-nav-' + s} onClick={() => A.mlsScrollTo(s)}>
          {VA_SECTION_LABELS[s]}{s === 'status' || s === 'property' ? <span className="rein-sidebar-badge">1</span> : null}
        </button>
      ))}
    </>
  );
}

/* the section anchors' id prefix, and the sections, of each state's form */
export const formSections = (key) => (key === 'ca' ? CA_SECTIONS : VA_SECTIONS);
export const anchorId = (key, s) => key + '-sec-' + s;

function sections(c, key) {
  if (key === 'ca') {
    return { address: caAddress(c), location: caLocation(c), structure: caStructure(c), land: caLand(c), interior: caInterior(c),
      exterior: caExterior(c), remarks: caRemarks(c), parking: caParking(c), community: caCommunity(c), adu: caAdu(c) };
  }
  if (key === 'tx' || key === 'ny') {
    const tx = key === 'tx';
    return { status: vaStatus(c), agent: (tx ? txAgent : nyAgent)(c), location: (tx ? txLocation : nyLocation)(c), property: vaProperty(c),
      features: vaFeatures(c), rooms: <Rooms c={c} />, marketing: (tx ? txMarketing : nyMarketing)(c), financial: (tx ? txFinancial : nyFinancial)(c),
      editor: <Editor c={c} mls={tx ? 'HAR MLS' : 'NYSAMLS/UNYREIS'} highlight="schools, community amenities, recent updates" />,
      photos: <Photos c={c} title={tx ? 'HAR MLS Photo Requirements' : 'NYSAMLS/UNYREIS Photo Requirements'} last="Maximum 25 photos per listing" /> };
  }
  return { status: <>{reinGuide()}{vaStatus(c)}</>, agent: reinAgent(c), location: reinLocation(c), property: reinProperty(c),
    features: reinFeatures(c), rooms: reinRooms(c), marketing: reinMarketing(c), financial: reinFinancial(c),
    editor: <Editor c={c} mls="REIN MLS" highlight="views, recent updates, low HOA" />,
    photos: <Photos c={c} title="REIN MLS Photo Requirements" last="Maximum 25 photos per listing in REIN" /> };
}

/* ── the form: drawn again only when its version (M.v) moves ── */
export const FormBody = memo(function FormBody({ A, M }) {
  const key = M.form.key;
  const c = { A, M, left: (id, max) => { M.cntMax[id] = max; return M.cnt[id] != null ? M.cnt[id] : max; } };
  const all = sections(c, key);
  return formSections(key).map((s) => <div className="rein-section-anchor" id={anchorId(key, s)} key={s}>{all[s]}</div>);
}, (a, b) => a.v === b.v);
