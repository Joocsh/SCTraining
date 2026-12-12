/* ══════════════════════════════════════════════════════════
   The California seller case's data, as tc-ca-seller-case.js had it
   (8638 Hollywood Blvd, escrow 004274-PA).
   ══════════════════════════════════════════════════════════ */
export const DIR = '../assets/docs/tc-ca-hollywood/';
export const TC_ADDR = 'maria.rodriguez@theagencyre.com';
export const CASE_ADDR = '8638 Hollywood Blvd';
export const CASE_YEAR_SPLIT = 2026; /* Oct-Dec emails belong to the year before */
export const MAIL_REPLY_DELAY = 4000;
export const MAIL_MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

/* the form checks (norm, toMoney, toDate) */
function norm(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9$%,.]/g, ''); }
function toMoney(v) {
  var s = String(v || '').replace(/[^0-9.]/g, '');
  return s === '' ? NaN : parseFloat(s);
}
function toDate(v) {
  v = String(v || '').trim().toLowerCase();
  var MONTHS = { jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12 };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
  if (m) return m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]);
  m = /(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{2,4})/.exec(v);
  if (m) { var y = +m[3]; if (y < 100) y += 2000; return y + '-' + pad(+m[1]) + '-' + pad(+m[2]); }
  m = /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s*(\d{4})?/.exec(v);
  if (m) return (m[3] || '2026') + '-' + pad(MONTHS[m[1]]) + '-' + pad(+m[2]);
  return '';
}
export { norm, toMoney, toDate };

/* In-task 3-tier hints (Ask Ben): l1 and l2 are text, l3 is HTML */
export const TASK_HINTS = {
  "hs-file": {
    "title": "Búsqueda de APN y Datos de Parcela",
    "l1": "Buscar en el registro del asesor del condado la parcela exacta de 8638 Hollywood Blvd para obtener el APN, propietario registrado y año de construcción.",
    "l2": "Usa la tarjeta del Assessor arriba. Escribe \"8638 Hollywood\" y selecciona el resultado con el número exacto de calle. El precio de lista ($2,198,000) proviene del correo inicial de Ben.",
    "l3": "<div class=\"wf-task-hint-kicker\">Valores exactos del archivo:</div><ul class=\"wf-task-hint-list\"><li><strong>APN:</strong> <span class=\"wf-task-hint-chip\">5559-025-014</span></li><li><strong>Propietario registrado:</strong> <span class=\"wf-task-hint-chip\">Raymond Philips, as an individual</span></li><li><strong>Ciudad / Jurisdicción:</strong> <span class=\"wf-task-hint-chip\">City of Los Angeles</span></li><li><strong>Año de construcción:</strong> <span class=\"wf-task-hint-chip\">1958</span></li><li><strong>Precio de lista:</strong> <span class=\"wf-task-hint-chip\">$2,198,000</span></li></ul>"
  },
  "hs-p-missing": {
    "title": "Elementos pendientes para el listado",
    "l1": "Identificar qué información y autorizaciones necesita el TC del agente de listado (Ben) antes de preparar el RLA y subir los datos al MLS.",
    "l2": "Piensa en qué datos son indispensables para el cierre (préstamo), para DocuSign (contactos) y para la posesión (inquilinos). Recuerda que jamás se solicita el Seguro Social por correo electrónico.",
    "l3": "<div class=\"wf-task-hint-kicker\">Opciones correctas a seleccionar:</div><ul class=\"wf-task-hint-list\"><li><span class=\"wf-task-hint-chip\">&#10003; Raymond&rsquo;s email and phone</span> (para firmas en DocuSign)</li><li><span class=\"wf-task-hint-chip\">&#10003; Who services his mortgage</span> (para el payoff al cierre)</li><li><span class=\"wf-task-hint-chip\">&#10003; Occupancy and showing instructions</span> (vacante, instrucciones para agentes)</li><li><span class=\"wf-task-hint-chip\">&#10003; Whether the guest apartment is rented</span> (los inquilinos alteran la venta)</li><li><span style=\"color:#dc2626\">&#10007; NO seleccionar:</span> Social Security number por email, pre-approval letter ni home inspection.</li></ul>"
  },
  "hs-intake-info": {
    "title": "Redacción: Solicitar elementos pendientes a Ben",
    "l1": "Pedirle internamente a Ben Belack los 4 datos indispensables para abrir el archivo del listado antes de la reunión con Raymond.",
    "l2": "Este es un correo estrictamente interno con tu agente (Ben). No incluyas al cliente vendedor (Raymond) en este checklist inicial.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y estructura del correo:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Ben Belack &lt;bbelack@theagencyre.com&gt;</span></li><li><strong>En copia (CC):</strong> Vacío (o Emily Cavan). <em style=\"color:#dc2626\">¡No copiar a Raymond!</em></li><li><strong>Asunto:</strong> Debe contener <span class=\"wf-task-hint-chip\">8638 Hollywood</span> y el propósito (listing file / items).</li><li><strong>4 Puntos en el cuerpo:</strong><ol style=\"margin-top:4px;padding-left:18px;\"><li>Email y celular de Raymond para DocuSign</li><li>Servicer de la hipoteca (Shellpoint) para el payoff</li><li>Instrucciones de visitas y ocupación</li><li>Si el apartamento de invitados está alquilado</li></ol></li></ul>"
  },
  "hs-zf": {
    "title": "ZipForms: Paquete de Listado Residencial (RLA)",
    "l1": "Completar los términos del contrato de listado residencial (RLA) y adjuntos en zipForm según las instrucciones de Ben.",
    "l2": "Revisa el correo matutino de Ben: Vendedor Raymond Philips, periodo 10/22/2025 al 04/21/2026, precio $2,198,000, comisión 2.5% (+ 1% no representado), TheMLS.com + CLAW, concesiones en el MLS, NHD en 5 días.",
    "l3": "<div class=\"wf-task-hint-kicker\">Términos acordados:</div><ul class=\"wf-task-hint-list\"><li><strong>Vendedor:</strong> Raymond Philips (con una sola &ldquo;L&rdquo;)</li><li><strong>Periodo de listado:</strong> 10/22/2025 al 04/21/2026</li><li><strong>Precio:</strong> $2,198,000</li><li><strong>Comisión:</strong> 2.5% (nuestro lado) + 1% si viene sin representante. Continuación 180 días.</li><li><strong>MLS:</strong> TheMLS.com + CLAW; concesiones solo en el MLS. NHD en 5 días.</li></ul>"
  },
  "hs-ss": {
    "title": "SkySlope: Configuración del Archivo del Listado",
    "l1": "Ingresar los metadatos oficiales del RLA firmado en el sistema de cumplimiento SkySlope.",
    "l2": "Usa los datos del RLA firmado por Raymond a las 3:12 PM. El vendedor debe escribirse exactamente como en título.",
    "l3": "<div class=\"wf-task-hint-kicker\">Campos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Dirección:</strong> 8638 Hollywood Blvd, Los Angeles, CA 90069</li><li><strong>APN:</strong> 5559-025-014</li><li><strong>Seller:</strong> Raymond Philips</li><li><strong>List price:</strong> $2,198,000</li><li><strong>Fechas:</strong> Comienza 10/22/2025 &middot; Termina 04/21/2026</li><li><strong>Representación:</strong> Seller side (listing)</li></ul>"
  },
  "hs-expire": {
    "title": "Respuesta a Ben: Conflicto de Fechas de Expiración",
    "l1": "Explicar qué fecha de expiración registrar en el calendario cuando el contrato firmado y los términos adicionales tienen fechas distintas.",
    "l2": "El RLA firmado tiene una fecha fija (04/21/2026). El término adicional dice 6 meses desde MLS Active (05/20/2026). Solo una enmienda firmada puede cambiar el plazo oficial.",
    "l3": "<div class=\"wf-task-hint-kicker\">Estrategia recomendada:</div><ul class=\"wf-task-hint-list\"><li><strong>Opción correcta:</strong> &ldquo;Firm date + flag the conflict&rdquo; (calendarizar 04/21/2026 y señalar la discrepancia a Ben).</li><li><strong>Completar corchete:</strong> Reemplaza [date six months after Nov 20, 2025] por <span class=\"wf-task-hint-chip\">05/20/2026</span>.</li></ul>"
  },
  "hs-offer": {
    "title": "Revisión de la Oferta de 844 LLC",
    "l1": "Auditar la oferta en efectivo recibida y detectar errores críticos en la confirmación de agencia antes de contraofertar.",
    "l2": "Abre el RPA (Purchase Agreement). Revisa el precio, depósito, fecha de cierre, y especialmente el párrafo 2B (Agency Confirmation).",
    "l3": "<div class=\"wf-task-hint-kicker\">Puntos auditados:</div><ul class=\"wf-task-hint-list\"><li><strong>Comprador:</strong> 844 LLC (all cash)</li><li><strong>Oferta:</strong> $2,000,000 con depósito de $60,000</li><li><strong>Cierre propuesto:</strong> 02/06/2026</li><li><strong>Error crítico en &para;2B:</strong> Marca erróneamente doble agencia en cada línea. The Agency representa solo al vendedor y Compass solo al comprador.</li></ul>"
  },
  "hs-take-reply": {
    "title": "Redacción: Respuesta a Raymond sobre la oferta",
    "l1": "El vendedor pregunta si debería aceptar la oferta en efectivo de $2M. El rol del TC es neutral: coordinar una llamada con sus agentes licenciados (Ben y Emily), jamás dar consejos de precio o negociación.",
    "l2": "Revisa las plantillas disponibles. Selecciona la opción que conecta a Raymond con Ben y Emily y establece el horario de la llamada.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y estructura del correo:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Raymond Philips</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Ben Belack, Emily Cavan</span></li><li><strong>Plantilla recomendada:</strong> &ldquo;Connect him with Ben and Emily&rdquo;.</li><li><strong>Completar corchete:</strong> Reemplaza <span class=\"wf-task-hint-chip\">[day and time of the call]</span> por una hora concreta (ej. <em>today at 4:00 PM</em>).</li></ul>"
  },
  "hs-escrow-open": {
    "title": "Redacción: Apertura de Escrow con Patsy Addy",
    "l1": "Enviar el paquete contractual formalmente ejecutado (RPA, SCO 1, BCO 1, SCO 2, ETA 1) a la oficial de escrow para abrir la transacción y solicitar el preliminar de título.",
    "l2": "Revisa ETA No. 1 para la fecha de cierre acordada (02/12/2026), SCO No. 2 para precio final ($2,050,000) y comisiones, y las notas iniciales para el servicer del préstamo (Shellpoint).",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Patsy Addy &lt;patsy@closedescrow.com&gt;</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Ben Belack, Craig Strong</span> (agentes de ambas partes). <em style=\"color:#dc2626\">No copiar a Raymond.</em></li><li><strong>Asunto:</strong> Debe incluir <span class=\"wf-task-hint-chip\">Escrow opening: 8638 Hollywood Blvd</span></li><li><strong>Datos en el cuerpo:</strong> Partes (Raymond Philips y 844 LLC), Precio ($2,050,000 all cash), Depósito ($61,500 / 3% antes del 2/2 y antes de acceso), Cierre (02/12/2026), Préstamo (Shellpoint Mortgage), Comisiones (The Agency 2.5%, Compass 2.0%).</li></ul>"
  },
  "hs-emd": {
    "title": "Registro del Depósito de Garantía (EMD)",
    "l1": "Verificar en el recibo de escrow que los fondos entraron completos, dentro del plazo contractual y registrar la entidad ordenante.",
    "l2": "Abre el PDF del recibo EMD adjunto en el correo de Patsy. Observa quién envió la transferencia y la fecha de recepción.",
    "l3": "<div class=\"wf-task-hint-kicker\">Valores a registrar:</div><ul class=\"wf-task-hint-list\"><li><strong>Monto recibido:</strong> <span class=\"wf-task-hint-chip\">$61,500.00</span></li><li><strong>Porcentaje:</strong> <span class=\"wf-task-hint-chip\">3% of the final price</span> (3% de $2,050,000)</li><li><strong>Recibido de:</strong> <span class=\"wf-task-hint-chip\">Coopable Inc., for the benefit of 844 LLC</span></li><li><strong>Fecha de recepción:</strong> <span class=\"wf-task-hint-chip\">01/29/2026</span></li><li><strong>¿A tiempo?:</strong> <span class=\"wf-task-hint-chip\">Yes</span> (antes del plazo del 02/02 y antes del acceso)</li></ul>"
  },
  "hs-p-pkg": {
    "title": "Paquete de Divulgaciones del Vendedor",
    "l1": "Determinar qué documentos obligatorios debe entregar el vendedor individual en una casa unifamiliar de Los Ángeles construida en 1958 en zona de alto riesgo de incendios.",
    "l2": "La casa es de 1958 (aplica Lead Paint), está en Very High FHSZ (aplica FHDS y Defensible Space), no hay HOA ni compraste hace menos de 18 meses.",
    "l3": "<div class=\"wf-task-hint-kicker\">Documentos a seleccionar:</div><ul class=\"wf-task-hint-list\"><li><span class=\"wf-task-hint-chip\">&#10003; TDS</span> (Transfer Disclosure Statement)</li><li><span class=\"wf-task-hint-chip\">&#10003; SPQ</span> (Seller Property Questionnaire)</li><li><span class=\"wf-task-hint-chip\">&#10003; NHD report &amp; statement</span> (Natural Hazards)</li><li><span class=\"wf-task-hint-chip\">&#10003; FHDS</span> (Fire Hardening &amp; Defensible Space)</li><li><span class=\"wf-task-hint-chip\">&#10003; Lead-based paint disclosure</span> (Construcción anterior a 1978)</li><li><span class=\"wf-task-hint-chip\">&#10003; Earthquake &amp; Hazards booklets</span></li><li><span class=\"wf-task-hint-chip\">&#10003; Listing agent AVID</span></li></ul>"
  },
  "hs-p-flags": {
    "title": "Puntos de Atención en las Divulgaciones",
    "l1": "Identificar qué aspectos divulgados por el vendedor llamarán la atención del inspector o del comprador.",
    "l2": "Revisa el NHD y el SPQ: zona de fuego, zona de deslizamientos (Hollywood Hills), pintura interior reciente y desbroce de maleza anual.",
    "l3": "<div class=\"wf-task-hint-kicker\">Puntos clave:</div><ul class=\"wf-task-hint-list\"><li><span class=\"wf-task-hint-chip\">&#10003; Very High Fire Hazard Severity Zone</span></li><li><span class=\"wf-task-hint-chip\">&#10003; Landslide hazard zone</span></li><li><span class=\"wf-task-hint-chip\">&#10003; Interior paint in November 2025</span> (puede ocultar condiciones de muros)</li><li><span class=\"wf-task-hint-chip\">&#10003; Weed clearance every summer</span> (deber obligatorio en zona de incendio)</li></ul>"
  },
  "hs-disc": {
    "title": "Redacción: Entrega de Divulgaciones a Craig Strong",
    "l1": "Enviar el paquete firmado de divulgaciones del vendedor al agente del comprador y solicitar la firma de recibo de 844 LLC.",
    "l2": "El comprador (844 LLC / Puneet) está representado por Craig Strong (Compass). La comunicación debe dirigirse siempre a Craig, nunca directo al cliente.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Craig Strong &lt;craig.strong@compass.com&gt;</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Ben Belack</span></li><li><strong>Asunto:</strong> <span class=\"wf-task-hint-chip\">Seller disclosures: 8638 Hollywood Blvd</span></li><li><strong>Cuerpo:</strong> Listar los documentos adjuntos (TDS, SPQ, NHD, FHDS, Lead Paint, folletos de terremotos/riesgos, AVID) y pedir que 844 LLC firme los acuses de recibo.</li></ul>"
  },
  "hs-access": {
    "title": "Redacción: Logística de Acceso para Inspección a Raymond",
    "l1": "Explicar a Raymond qué servicios e ingresos necesita el inspector de Home-Front para concluir la inspección antes de que venza el plazo de contingencia el 02/06/2026.",
    "l2": "Revisa el correo de Craig: faltó gas (SoCalGas), falta termostato para probar calefacción, y acceso al garaje y clóset del calentador.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Raymond Philips</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Ben Belack</span></li><li><strong>Asunto:</strong> Debe mencionar inspección y <span class=\"wf-task-hint-chip\">8638 Hollywood</span></li><li><strong>Puntos a solicitar:</strong> Reconectar gas, instalar termostato funcional, dejar llaves de garaje/calentador en lockbox, recordando la fecha límite de investigación (Viernes 2/6).</li></ul>"
  },
  "hs-rr-reply": {
    "title": "Respuesta a Raymond sobre el crédito de $50,000",
    "l1": "El vendedor pregunta si debería otorgar los $50,000 que pidió el comprador en RR No. 1. El rol del TC es recordar la fecha límite y conectar con los agentes.",
    "l2": "El TC nunca asesora en negociación económica. Elige la plantilla que delega la decisión en Ben y Emily y señala el plazo de contingencia.",
    "l3": "<div class=\"wf-task-hint-kicker\">Opción recomendada:</div><ul class=\"wf-task-hint-list\"><li><strong>Opción:</strong> &ldquo;Connect him; give the timing&rdquo;</li><li><strong>Completar corchete:</strong> Reemplaza [investigation deadline] por <span class=\"wf-task-hint-chip\">Friday, February 6</span>.</li></ul>"
  },
  "hs-rr": {
    "title": "Acuerdo Final de Reparaciones (RR No. 2 & CR-B)",
    "l1": "Registrar los términos pactados de reparaciones y verificar que el comprador haya firmado la remoción de contingencia en tiempo.",
    "l2": "Revisa RR No. 2, Addendum No. 1 y el formulario CR-B firmado el 02/06/2026.",
    "l3": "<div class=\"wf-task-hint-kicker\">Valores acordados:</div><ul class=\"wf-task-hint-list\"><li><strong>Crédito del vendedor:</strong> $15,000.00</li><li><strong>Reparaciones adicionales:</strong> 17 reparaciones en Addendum No. 1</li><li><strong>Remoción de contingencia (CR-B):</strong> Firmado a tiempo el 02/06/2026</li></ul>"
  },
  "hs-repairs": {
    "title": "Redacción: Coordinación de Reparaciones con Raymond",
    "l1": "Notificar a Raymond el acuerdo alcanzado en el Request for Repair No. 2 y fijar el plazo estricto para tener listas las 17 reparaciones antes del walk-through final.",
    "l2": "Revisa Addendum No. 1 y RR No. 2. El comprador aceptó $15,000 de crédito y 17 reparaciones. El walk-through final es el 02/12/2026 a las 9:00 AM (día de cierre).",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Raymond Philips</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Ben Belack</span></li><li><strong>Asunto:</strong> <span class=\"wf-task-hint-chip\">Repairs due before the walk-through: 8638 Hollywood Blvd</span></li><li><strong>Puntos en el cuerpo:</strong> Mencionar el crédito de $15,000, las 17 reparaciones en Addendum No. 1, plazo límite (Jueves 12 de feb, 9:00 AM) y pedir facturas o recibos de contratista.</li></ul>"
  },
  "hs-prelim": {
    "title": "Revisión del Informe Preliminar de Título",
    "l1": "Auditar el informe preliminar de Fidelity National Title para identificar qué gravámenes y notas deben liquidarse o aclararse antes de grabar la escritura.",
    "l2": "Abre el preliminar (PDF prelim). Revisa el apartado de vesting, la escritura de hipoteca (Deed of Trust) y la sección de gravámenes e impuestos.",
    "l3": "<div class=\"wf-task-hint-kicker\">Valores a registrar:</div><ul class=\"wf-task-hint-list\"><li><strong>Vesting:</strong> <span class=\"wf-task-hint-chip\">Raymond Philips, a single man</span></li><li><strong>Monto original de la hipoteca:</strong> <span class=\"wf-task-hint-chip\">$1,162,000</span> (Shellpoint)</li><li><strong>Gravamen de impuestos 2019:</strong> <span class=\"wf-task-hint-chip\">$928.51</span></li><li><strong>Juicios registrados contra:</strong> <span class=\"wf-task-hint-chip\">A similar name: Raymond Phillips (two L&rsquo;s)</span></li><li><strong>Cómo se aclaran:</strong> <span class=\"wf-task-hint-chip\">The seller&rsquo;s Statement of Information</span> (SI)</li></ul>"
  },
  "hs-si": {
    "title": "Redacción: Elementos de Título y Payoff a Raymond",
    "l1": "Pedir discretamente a Raymond que llene el Statement of Information (SI) en el portal de escrow y envíe su número de préstamo Shellpoint para el payoff.",
    "l2": "Sé profesional y prudente: aclara que los juicios encontrados están bajo un nombre similar (\"Phillips\" con dos L) y que el SI sirve para descartar que sea él. No describas detalles innecesarios de los juicios.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Raymond Philips</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Patsy Addy, Ben Belack</span>. <em style=\"color:#dc2626\">No copiar al comprador.</em></li><li><strong>Asunto:</strong> <span class=\"wf-task-hint-chip\">Title items to clear: 8638 Hollywood Blvd</span></li><li><strong>Puntos en el cuerpo:</strong> Statement of Information para descartar juicios del nombre similar, número de préstamo Shellpoint para payoff, y aviso de que dos gravámenes fiscales pequeños se deducirán al cierre.</li></ul>"
  },
  "hs-p-preclose": {
    "title": "Lista de Requisitos Pre-Cierre",
    "l1": "Seleccionar las tareas indispensables que deben completarse antes de que el archivo pueda grabar en el condado.",
    "l2": "Es una compra en efectivo (sin prestamista del comprador ni tasación) y sin HOA. Aplican los gravámenes, la hipoteca, las reparaciones, FIRPTA y las ordenanzas locales de LA (9A y bajo consumo de agua).",
    "l3": "<div class=\"wf-task-hint-kicker\">Tareas obligatorias:</div><ul class=\"wf-task-hint-list\"><li><span class=\"wf-task-hint-chip\">&#10003; Shellpoint payoff demand</span></li><li><span class=\"wf-task-hint-chip\">&#10003; Seller&rsquo;s Statement of Information</span></li><li><span class=\"wf-task-hint-chip\">&#10003; Unsecured tax liens paid through escrow</span></li><li><span class=\"wf-task-hint-chip\">&#10003; LADWP Certificate of Compliance</span></li><li><span class=\"wf-task-hint-chip\">&#10003; City 9A report</span></li><li><span class=\"wf-task-hint-chip\">&#10003; FIRPTA affidavit</span></li><li><span class=\"wf-task-hint-chip\">&#10003; 17 repairs before walk-through</span></li></ul>"
  },
  "hs-ac": {
    "title": "Redacción: Confirmación de Agencia (AC) a Craig Strong",
    "l1": "Enviar el formulario AC para subsanar el error de doble agencia en el RPA §2B detectado en la auditoría de cumplimiento de The Agency.",
    "l2": "Revisa el correo de Ingrid Mejia. El AC aclara que The Agency representa únicamente al vendedor y Compass únicamente al comprador.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Craig Strong &lt;craig.strong@compass.com&gt;</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Ben Belack</span></li><li><strong>Asunto:</strong> <span class=\"wf-task-hint-chip\">Agency confirmation (AC) for signature: 8638 Hollywood Blvd</span></li><li><strong>Puntos en el cuerpo:</strong> Explicar el error en RPA §2B, indicar las representaciones reales exclusivas y solicitar la firma de Puneet (844 LLC) antes del cierre del 2/12.</li></ul>"
  },
  "hs-wire": {
    "title": "Redacción: ALERTA DE FRAUDE DE WIRE a Raymond",
    "l1": "Detener de inmediato a Raymond para que no envíe sus datos bancarios a un correo fraudulento de phishing y dirigirlo al teléfono oficial de escrow.",
    "l2": "El correo falso proviene de \"closedescrow-docs.com\" y le pide no llamar por teléfono. El TC debe actuar de inmediato como escudo de seguridad.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Raymond Philips</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Patsy Addy, Ben Belack</span></li><li><strong>Asunto:</strong> Debe alertar sobre no enviar datos (ej: <span class=\"wf-task-hint-chip\">Do not send your bank details: 8638 Hollywood Blvd</span>)</li><li><strong>Puntos indispensables:</strong> Advertir que es un fraude, señalar el dominio falso, y ordenar que llame a Patsy a su número oficial telefónico para dar instrucciones verbales.</li></ul>"
  },
  "hs-stmt": {
    "title": "Conciliación del Seller Settlement Statement",
    "l1": "Reconciliar los números finales del estado de cuenta de cierre contra el contrato, contraofertas y acuerdos de reparación.",
    "l2": "Abre el PDF sellerStmt adjunto en el correo de Patsy. Compara el precio, la liquidación de Shellpoint, el crédito de reparación y las comisiones pactadas en SCO No. 2.",
    "l3": "<div class=\"wf-task-hint-kicker\">Valores a verificar:</div><ul class=\"wf-task-hint-list\"><li><strong>Precio de venta:</strong> <span class=\"wf-task-hint-chip\">$2,050,000.00</span></li><li><strong>Payoff de Shellpoint:</strong> <span class=\"wf-task-hint-chip\">$1,087,879.42</span></li><li><strong>Crédito al comprador:</strong> <span class=\"wf-task-hint-chip\">$15,000.00</span> (según RR No. 2)</li><li><strong>Comisión The Agency (2.5%):</strong> <span class=\"wf-task-hint-chip\">$51,250.00</span></li><li><strong>Comisión Compass (2.0%):</strong> <span class=\"wf-task-hint-chip\">$41,000.00</span> (SCO No. 2 mantuvo 2.0%)</li><li><strong>Retención de maleza (brush clearance):</strong> <span class=\"wf-task-hint-chip\">$5,000.00</span></li><li><strong>Net proceeds al vendedor:</strong> <span class=\"wf-task-hint-chip\">$825,098.47</span></li></ul>"
  },
  "hs-wrapup": {
    "title": "Redacción: Cierre y Números Finales a Raymond",
    "l1": "Felicitar al cliente vendedor, certificar la grabación de la escritura y resumir el estado final de sus fondos y deberes post-cierre.",
    "l2": "Revisa el estado de cierre conciliado: precio $2,050,000, payoff $1,087,879.42, crédito $15,000, comisiones ($51,250 y $41,000), retención de $5,000 y fondos netos de $825,098.47.",
    "l3": "<div class=\"wf-task-hint-kicker\">Requisitos y datos clave:</div><ul class=\"wf-task-hint-list\"><li><strong>Para (To):</strong> <span class=\"wf-task-hint-chip\">Raymond Philips</span></li><li><strong>En copia (CC):</strong> <span class=\"wf-task-hint-chip\">Ben Belack, Emily Cavan</span>. <em style=\"color:#dc2626\">No copiar a la otra parte.</em></li><li><strong>Asunto:</strong> <span class=\"wf-task-hint-chip\">Closed: 8638 Hollywood Blvd, your final numbers</span></li><li><strong>Puntos en el cuerpo:</strong> Confirmar grabación de escritura (02/12/2026), desglosar números netos ($825,098.47), explicar retención de $5,000 por maleza, y recordar cancelar seguros/servicios y guardar estado para reporte 1099-S.</li></ul>"
  }
};

/* Real listing file, 8638 Hollywood Blvd (escrow 004274-PA) */
export const DOCS = {
  rla:        ['rla.pdf', 'Residential Listing Agreement (RLA)', 'C.A.R. RLA 6/25 · Signed Oct 22, 2025'],
  mlsa:       ['mlsa.pdf', 'MLS Addendum (MLSA)', 'TheMLS.com + CLAW'],
  sa:         ['sa.pdf', "Seller's Advisory (SA)", 'C.A.R. SA'],
  bca:        ['bca.pdf', 'Broker Compensation Advisory (BCA)', 'C.A.R. BCA'],
  ad:         ['ad.pdf', 'Agency Relationship Disclosure (AD)', 'C.A.R. AD · Seller'],
  prbs:       ['prbs.pdf', 'Possible Representation of More Than One Buyer or Seller (PRBS)', 'C.A.R. PRBS'],
  fhda:       ['fhda.pdf', 'Fair Housing & Discrimination Advisory (FHDA)', 'C.A.R. FHDA'],
  ccpa:       ['ccpa.pdf', 'California Consumer Privacy Act Advisory (CCPA)', 'C.A.R. CCPA'],
  dia:        ['dia.pdf', 'Disclosure Information Advisory (DIA)', 'C.A.R. DIA'],
  aba:        ['agency-aba.pdf', 'Affiliated Business Arrangement Disclosure', 'The Agency · Closed Escrow affiliation'],
  lad:        ['local-area-disclosures.pdf', 'Local Area Disclosures', 'The Agency · Brokerage disclosure'],
  mls:        ['mls-listing.pdf', 'MLS Listing Sheet', 'MLS# 25620067 · Active Nov 20, 2025'],
  rpa:        ['rpa.pdf', 'Residential Purchase Agreement (RPA)', 'Compass · 844 LLC · $2,000,000 cash'],
  sco1:       ['sco1.pdf', 'Seller Counter Offer No. 1 + Addendum No. 1', '$2,085,000 · Jan 25, 2026'],
  bco1:       ['bco1.pdf', 'Buyer Counter Offer No. 1', '$2,050,000 · Jan 26, 2026'],
  sco2:       ['sco2.pdf', 'Seller Counter Offer No. 2 + Addendum No. 1', '$2,050,000 · Jan 27, 2026'],
  eta:        ['eta1.pdf', 'Extension of Time Amendment No. 1 (ETA)', 'COE moved to Feb 12, 2026'],
  ac:         ['ac.pdf', 'Confirmation of Real Estate Agency Relationships (AC)', 'Signed Feb 9–10, 2026'],
  aaa:        ['aaa.pdf', 'Additional Agent Acknowledgement (AAA)', 'C.A.R. AAA'],
  compass:    ['compass-disclosures.pdf', 'Cooperating Broker Disclosures (Compass)', 'Buyer brokerage'],
  frr:        ['frr-pa.pdf', 'Federal Reporting Requirement Purchase Addendum (FRR-PA)', 'All-cash purchase by an LLC'],
  bia:        ['bia.pdf', "Buyer's Investigation Advisory (BIA)", 'C.A.R. BIA'],
  bhia:       ['bhia.pdf', "Buyer Homeowners' Insurance Advisory (BHIA)", 'C.A.R. BHIA'],
  wfa:        ['wfa.pdf', 'Wire Fraud Advisory (WFA)', 'C.A.R. WFA'],
  sbsa:       ['sbsa.pdf', 'Statewide Buyer & Seller Advisory (SBSA)', 'C.A.R. SBSA'],
  mca:        ['mca.pdf', 'Market Conditions Advisory (MCA)', 'C.A.R. MCA'],
  emd:        ['emd-receipt.pdf', 'Receipt of Funds Wired In · EMD', 'Closed Escrow · $61,500 · Jan 29, 2026'],
  escrow:     ['escrow-instructions.pdf', 'Escrow Instructions', 'Closed Escrow, Inc. · #004274-PA'],
  escrowAck:  ['escrow-holder-ack.pdf', 'Escrow Holder Acknowledgement', 'Closed Escrow, Inc.'],
  commission: ['commission-instructions.pdf', 'Instructions to Pay Commission', 'The Agency · $51,250'],
  cda:        ['cda.pdf', 'Commission Disbursement Allocation (CDA)', 'Listing Broker · $51,250'],
  tds:        ['tds.pdf', 'Real Estate Transfer Disclosure Statement (TDS)', 'Seller: Raymond Philips'],
  spq:        ['spq.pdf', 'Seller Property Questionnaire (SPQ)', 'Seller: Raymond Philips'],
  nhd:        ['nhd-report.pdf', 'Natural Hazard Disclosure Report', 'Disclosure Source · Escrow 004274-PA'],
  nhdStmt:    ['nhd-statement.pdf', 'Natural Hazard Disclosure Statement', 'Very High FHSZ · Landslide zone'],
  nhdInv:     ['nhd-invoice.pdf', 'NHD Report Invoice', 'Disclosure Source · $75'],
  fhds:       ['fhds.pdf', 'Fire Hardening & Defensible Space Disclosure (FHDS)', 'C.A.R. FHDS'],
  lpd:        ['lpd.pdf', 'Lead-Based Paint Disclosure (LPD)', 'Built 1958 (pre-1978)'],
  earthquake: ['earthquake.pdf', 'Residential Earthquake Risk Disclosure', 'Statutory disclosure'],
  hazards:    ['hazard-receipt.pdf', 'Combined Hazards Booklet · Receipt', 'Statutory booklets'],
  wcmd:       ['wcmd.pdf', 'Water-Conserving Plumbing & CO Detector Notice (WCMD)', 'C.A.R. WCMD'],
  sfls:       ['sfls.pdf', 'Square Footage & Lot Size Advisory (SFLS)', 'C.A.R. SFLS'],
  wfda:       ['wfda.pdf', 'Wildfire Disaster Advisory (WFDA)', 'C.A.R. WFDA'],
  avidLA:     ['avid-listing.pdf', 'AVID · Listing Agent', 'The Agency'],
  avidBA:     ['avid-buyer.pdf', "AVID · Buyer's Agent", 'Compass'],
  inspect:    ['home-inspection.pdf', 'Home Inspection Report · Summary', 'Home-Front Inspection Services · Jan 29, 2026'],
  rr1:        ['rr1.pdf', 'Request for Repair No. 1 + Seller Response', '$50,000 asked · $15,000 offered'],
  rr2:        ['rr2.pdf', 'Request for Repair No. 2 + Addendum No. 1', '$15,000 + 17 repairs · Feb 6, 2026'],
  crb:        ['crb1.pdf', 'Buyer Contingency Removal No. 1 (CR-B)', 'Signed with RR No. 2'],
  prelim:     ['prelim.pdf', 'Preliminary Title Report', 'Fidelity National Title · 1500-2601863'],
  prelimRcpt: ['prelim-receipt.pdf', 'Receipt for Preliminary Title Report', 'Closed Escrow'],
  city:       ['city-reports.pdf', 'City Required Reports (9A)', 'LA Building & Safety'],
  coc:        ['ladwp-coc.pdf', 'LADWP Certificate of Compliance', 'Water conservation · Feb 6, 2026'],
  cocCover:   ['coc-cover.pdf', 'Certificate of Compliance · Escrow Cover', 'Closed Escrow'],
  retrofit:   ['retrofit-invoice.pdf', 'Retrofitting Invoice', 'LA Low Flush Toilets'],
  qs:         ['qs-firpta.pdf', 'FIRPTA · Qualified Substitute Declaration', 'Closed Escrow'],
  vp:         ['vp.pdf', 'Verification of Property Condition (VP)', 'Final walk-through · Feb 12, 2026'],
  closingPkg: ['closing-package.pdf', 'Closing Package', 'Escrow 004274-PA'],
  sellerStmt: ["seller-statement.pdf", "Seller's Final Settlement Statement", 'Closed Feb 12, 2026 · Net $825,098.47']
};
export const CONTACTS = {
  'tc':      { name: 'Maria Rodriguez', role: 'Transaction Coordinator (you)', brokerage: 'The Agency', email: TC_ADDR, phone: '(424) 555-0148', initials: 'MR', color: 'linear-gradient(135deg, #1565c0, #17c3d4)' },
  'ben':     { name: 'Ben Belack', role: 'Listing Agent', brokerage: 'The Agency', email: 'bbelack@theagencyre.com', phone: '(310) 497-6789', initials: 'BB', color: 'linear-gradient(135deg, #111827, #374151)' },
  'emily':   { name: 'Emily Cavan', role: 'Listing Agent', brokerage: 'The Agency', email: 'emily.cavan@theagencyre.com', phone: '(424) 555-0133', initials: 'EC', color: 'linear-gradient(135deg, #334155, #64748b)' },
  'raymond': { name: 'Raymond Philips', role: 'Seller (owner of record)', brokerage: 'Client', email: 'raymond.philips@email.com', phone: '(323) 555-0164', initials: 'RP', color: 'linear-gradient(135deg, #0284c7, #0369a1)' },
  'craig':   { name: 'Craig Strong', role: "Buyer's Agent", brokerage: 'Compass', email: 'craig.strong@compass.com', phone: '(818) 987-9700', initials: 'CS', color: 'linear-gradient(135deg, #1f2937, #4b5563)' },
  'patsy':   { name: 'Patsy Addy', role: 'Escrow Officer', brokerage: 'Closed Escrow, Inc.', email: 'patsy@closedescrow.com', phone: '(424) 203-1296', initials: 'PA', color: 'linear-gradient(135deg, #6366f1, #4f46e5)' },
  'cesar':   { name: 'Cesar Hernandez', role: 'Title Officer', brokerage: 'Fidelity National Title', email: 'Team.Cesar@fnf.com', phone: '(818) 758-6869', initials: 'CH', color: 'linear-gradient(135deg, #7c3aed, #5b21b6)' },
  'ingrid':  { name: 'Ingrid Mejia', role: 'Transaction Compliance', brokerage: 'The Agency', email: 'ingrid.mejia@theagencyre.com', phone: '(424) 555-0120', initials: 'IM', color: 'linear-gradient(135deg, #be185d, #9d174d)' },
  'puneet':  { name: 'Puneet Mehta', role: 'Buyer (Member, 844 LLC)', brokerage: '844 LLC, an Arizona LLC', email: 'puneet.mehta@email.com', phone: '', initials: 'PM', color: 'linear-gradient(135deg, #0e7490, #155e75)' }
};
export const CONTACT_ORDER = ['ben', 'emily', 'raymond', 'craig', 'patsy', 'cesar', 'ingrid'];
export const DOC_TYPES = {};
(function () {
  var reports = ['mls', 'emd', 'nhd', 'nhdInv', 'inspect', 'prelim', 'prelimRcpt', 'city', 'retrofit', 'closingPkg', 'sellerStmt', 'cda', 'cocCover'];
  var disclosures = ['sa', 'bca', 'ad', 'prbs', 'fhda', 'ccpa', 'dia', 'aba', 'lad', 'aaa', 'compass', 'bia', 'bhia', 'wfa', 'sbsa', 'mca', 'tds', 'spq', 'nhdStmt', 'fhds', 'lpd', 'earthquake', 'hazards', 'wcmd', 'sfls', 'wfda', 'avidLA', 'avidBA', 'coc', 'qs', 'vp'];
  var labels = {
    rla: 'Listing Contract', mlsa: 'MLS Addendum', sa: "Seller's Advisory", bca: 'Broker Comp.', ad: 'Agency Disclosure', prbs: 'Agency Consent',
    fhda: 'Fair Housing', ccpa: 'Privacy Notice', dia: 'Disclosure Adv.', aba: 'Brokerage Discl.', lad: 'Brokerage Discl.', mls: 'MLS Sheet',
    rpa: 'Offer', sco1: 'Counter Offer', bco1: 'Buyer Counter', sco2: 'Counter Offer', eta: 'Extension', ac: 'Agency Confirm.',
    aaa: 'Acknowledgement', compass: 'Buyer Side', frr: 'Addendum', bia: 'Buyer Advisory', bhia: 'Buyer Advisory', wfa: 'Wire Fraud Adv.',
    sbsa: 'Advisory', mca: 'Advisory', emd: 'Escrow Receipt', escrow: 'Escrow Instr.', escrowAck: 'Escrow Ack.', commission: 'Commission',
    cda: 'Commission', tds: 'TDS', spq: 'SPQ', nhd: 'NHD Report', nhdStmt: 'NHD', nhdInv: 'Invoice', fhds: 'Fire Hardening',
    lpd: 'Lead Paint', earthquake: 'Earthquake', hazards: 'Hazard Booklets', wcmd: 'WCMD', sfls: 'SFLS', wfda: 'Wildfire Adv.',
    avidLA: 'AVID', avidBA: 'AVID', inspect: 'Inspection', rr1: 'Repair Request', rr2: 'Repair Request', crb: 'Contingency Rmv.',
    prelim: 'Title Report', prelimRcpt: 'Title Receipt', city: 'City Report', coc: 'Compliance Cert.', cocCover: 'Escrow Cover',
    retrofit: 'Invoice', qs: 'FIRPTA', vp: 'Walk-through', closingPkg: 'Closing Pkg.', sellerStmt: 'Closing Stmt.'
  };
  Object.keys(DOCS).forEach(function (k) {
    DOC_TYPES[k] = { type: reports.indexOf(k) > -1 ? 'report' : (disclosures.indexOf(k) > -1 ? 'disclosure' : 'contract'), badge: 'signed', label: labels[k] || 'Document' };
  });
})();
export const STEP_TITLES = {
  1: 'New Listing Assignment',
  2: 'Listing Agreement & MLS Launch',
  3: 'Offer & Counter Offers',
  4: 'Escrow & Deposit',
  5: 'Seller Disclosures',
  6: 'Inspections & Repair Negotiation',
  7: 'Title, Payoff & Pre-Closing',
  8: 'Closing & Seller Statement'
};
export const CONTACT_MATCH = {
  ben: ['belack'], emily: ['emily', 'cavan'], raymond: ['raymond', 'philips'], craig: ['craig', 'strong', 'compass'],
  patsy: ['patsy', 'addy', 'closedescrow'], cesar: ['cesar', 'fnf.com'], ingrid: ['ingrid', 'mejia'], puneet: ['puneet', 'mehta', '844']
};

/* ── zipForm: listing package (C.A.R. RLA 6/25) ── */
export const ZF_LAUNCHPAD = [
  { id: 'rla',  label: 'Residential Listing Agreement (RLA)', sub: 'C.A.R. RLA 6/25 · Exclusive right to sell', ok: true },
  { id: 'bca',  label: 'Broker Compensation Advisory (BCA)', sub: 'C.A.R. BCA · Attached to the RLA', ok: true },
  { id: 'mlsa', label: 'MLS Addendum (MLSA)', sub: 'C.A.R. MLSA', ok: true },
  { id: 'sa',   label: "Seller's Advisory (SA)", sub: 'C.A.R. SA', ok: true },
  { id: 'ad',   label: 'Agency Relationship Disclosure (AD)', sub: 'C.A.R. AD · Before the seller signs the listing', ok: true },
  { id: 'prbs', label: 'Possible Representation of More Than One Buyer or Seller (PRBS)', sub: 'C.A.R. PRBS', ok: true },
  { id: 'dia',  label: 'Disclosure Information Advisory (DIA)', sub: 'C.A.R. DIA', ok: true },
  { id: 'fhda', label: 'Fair Housing & Discrimination Advisory (FHDA)', sub: 'C.A.R. FHDA', ok: true },
  { id: 'ccpa', label: 'California Consumer Privacy Act Advisory (CCPA)', sub: 'C.A.R. CCPA', ok: true },
  { id: 'rpa',  label: 'Residential Purchase Agreement (RPA)', sub: 'C.A.R. RPA · Written by the buyer side', ok: false },
  { id: 'brbc', label: 'Buyer Representation Agreement (BRBC)', sub: 'C.A.R. BRBC · Buyer and buyer’s broker', ok: false },
  { id: 'bia',  label: "Buyer's Investigation Advisory (BIA)", sub: 'C.A.R. BIA · Goes with an offer', ok: false },
  { id: 'rr',   label: 'Request for Repair (RR)', sub: 'C.A.R. RR · After acceptance', ok: false }
];
function zfNum(v) { return parseFloat(String(v || '').replace(/[^0-9.]/g, '')); }
function zfMoney(n) { return function (v) { return Math.abs(zfNum(v) - n) < 0.5; }; }
export const ZF_SECTIONS = [
  {
    title: '1. Seller & Property',
    fields: [
      { id: 'seller', label: 'Seller', type: 'text', ph: 'Owner of record',
        validate: function (v) { var s = (v || '').toLowerCase(); return s.indexOf('raymond') > -1 && s.indexOf('philips') > -1 && s.indexOf('phillips') === -1; },
        hint: 'The owner of record, spelled exactly as on title: Philips, one L.', auto: 'Raymond Philips' },
      { id: 'address', label: 'Property address', type: 'text', ph: 'Street address',
        validate: function (v) { return /8638\s+hollywood/i.test(v || ''); }, hint: 'Street address from Ben’s email.', auto: '8638 Hollywood Blvd' },
      { id: 'city', label: 'City', type: 'text', ph: 'City',
        validate: function (v) { return /los angeles/i.test(v || ''); }, hint: 'The parcel is in the City of Los Angeles (Hollywood Hills West), not West Hollywood.', auto: 'Los Angeles' },
      { id: 'county', label: 'County', type: 'text', ph: 'County',
        validate: function (v) { return /los angeles/i.test(v || ''); }, hint: 'County from the assessor record.', auto: 'Los Angeles' },
      { id: 'zip', label: 'ZIP', type: 'text', ph: 'ZIP',
        validate: function (v) { return String(v || '').replace(/\D/g, '') === '90069'; }, hint: 'ZIP code from Ben’s email.', auto: '90069' },
      { id: 'apn', label: 'APN', type: 'text', ph: '0000-000-000',
        validate: function (v) { return String(v || '').replace(/\D/g, '') === '5559025014'; }, hint: 'The APN you found in the assessor search in Step 1.', auto: '5559-025-014' }
    ]
  },
  {
    title: '2. Listing Period & Price',
    fields: [
      { id: 'begin', label: 'Listing begins', type: 'text', kind: 'date', ph: 'mm/dd/yyyy',
        validate: function (v) { return toDate(v) === '2025-10-22'; }, hint: 'The listing is signed today.', auto: '10/22/2025' },
      { id: 'end', label: 'Listing ends', type: 'text', kind: 'date', ph: 'mm/dd/yyyy',
        validate: function (v) { return toDate(v) === '2026-04-21'; }, hint: 'Ben gave you the end date for the form. The 6-month rule from the MLS date goes in Additional Terms.', auto: '04/21/2026' },
      { id: 'price', label: 'Listing price', type: 'text', kind: 'money', ph: '$', validate: zfMoney(2198000),
        hint: 'List price from Ben’s email.', auto: '$2,198,000.00' }
    ]
  },
  {
    title: '3. Compensation',
    fields: [
      { id: 'comp', label: "Compensation to Seller's Broker", type: 'text', ph: '%',
        validate: function (v) { return zfNum(v) === 2.5; }, hint: 'Our side only, from Ben’s email.', auto: '2.500' },
      { id: 'unrep', label: 'Additional if the buyer is unrepresented', type: 'text', ph: '%',
        validate: function (v) { return zfNum(v) === 1; }, hint: 'Applies only when the buyer has no agent.', auto: '1.000' },
      { id: 'cont', label: 'Continuation period', type: 'text', ph: 'days',
        validate: function (v) { return zfNum(v) === 180; }, hint: 'Days after the listing ends, from Ben’s email.', auto: '180' }
    ]
  },
  {
    title: '4. Marketing & Reports',
    fields: [
      { id: 'mls', label: 'MLS', type: 'select',
        options: [['', 'Select...'], ['themls_claw', 'TheMLS.com (primary) + CLAW'], ['crmls', 'CRMLS only'], ['none', 'Office exclusive (no MLS)']],
        validate: function (v) { return v === 'themls_claw'; }, hint: 'Ben named two MLSs.', auto: 'themls_claw' },
      { id: 'concessions', label: 'Market willingness to consider concessions', type: 'select',
        options: [['', 'Select...'], ['mls', 'Yes, in the MLS (no amount stated)'], ['all', 'Yes, in all marketing with the amount'], ['no', 'No']],
        validate: function (v) { return v === 'mls'; }, hint: 'Check what Raymond allowed and where.', auto: 'mls' },
      { id: 'nhd', label: 'Natural Hazard Disclosure report', type: 'select',
        options: [['', 'Select...'], ['seller5', 'Seller orders and pays within 5 days'], ['buyer', 'Buyer orders'], ['none', 'Not ordered']],
        validate: function (v) { return v === 'seller5'; }, hint: 'RLA 2F(3): who orders the NHD and when.', auto: 'seller5' },
      { id: 'letters', label: 'Buyer letters', type: 'select',
        options: [['', 'Select...'], ['present', 'Present buyer letters'], ['nopresent', 'Do not present buyer letters']],
        validate: function (v) { return v === 'present'; }, hint: 'Raymond’s instruction about buyer letters is in Ben’s email.', auto: 'present' }
    ]
  }
];
export const ZF_FF = [
  ['seller', 'Seller (owner of record)', 'Raymond Philips', '0-0'],
  ['address', 'Property address', '8638 Hollywood Blvd', '0-1'],
  ['apn', "Assessor's Parcel No. (APN)", '5559-025-014', '0-5'],
  ['begin', 'Listing begins', '10/22/2025', '1-0'],
  ['end', 'Listing ends', '04/21/2026', '1-1'],
  ['price', 'Listing price', '$2,198,000.00', '1-2']
];

/* ── SkySlope listing file ── */
export const SS_SLOT_DOC_MAP = {
  rla: 'rla', bca: 'bca', mlsa: 'mlsa', sa: 'sa', ad: 'ad', prbs: 'prbs',
  dia: 'dia', fhda: 'fhda', ccpa: 'ccpa', aba: 'aba', lad: 'lad'
};
export const SS_FIELDS = [
  { id: 'ss_address', label: 'Property address', ph: 'Street address',
    validate: function (v) { return /8638\s+hollywood/i.test(v || ''); }, hint: 'Property from the RLA.', auto: '8638 Hollywood Blvd, Los Angeles, CA 90069' },
  { id: 'ss_apn', label: 'APN', ph: '0000-000-000',
    validate: function (v) { return String(v || '').replace(/\D/g, '') === '5559025014'; }, hint: 'The APN from the assessor search.', auto: '5559-025-014' },
  { id: 'ss_seller', label: 'Seller', ph: 'Full name',
    validate: function (v) { var s = (v || '').toLowerCase(); return s.indexOf('raymond') > -1 && s.indexOf('philips') > -1 && s.indexOf('phillips') === -1; }, hint: 'Owner of record, spelled as on title.', auto: 'Raymond Philips' },
  { id: 'ss_price', label: 'List price', kind: 'money', ph: '$',
    validate: function (v) { return Math.abs(toMoney(v) - 2198000) < 0.5; }, hint: 'List price from the RLA.', auto: '$2,198,000' },
  { id: 'ss_begin', label: 'Listing begins', kind: 'date', ph: 'mm/dd/yyyy',
    validate: function (v) { return toDate(v) === '2025-10-22'; }, hint: 'RLA begin date.', auto: '10/22/2025' },
  { id: 'ss_end', label: 'Listing ends', kind: 'date', ph: 'mm/dd/yyyy',
    validate: function (v) { return toDate(v) === '2026-04-21'; }, hint: 'RLA end date.', auto: '04/21/2026' },
  { id: 'ss_side', label: 'Representation', ph: 'Buyer / Seller',
    validate: function (v) { return /seller|listing/i.test(v || ''); }, hint: 'Which side does The Agency represent?', auto: 'Seller side (listing)' }
];
export const SS_CHECKLIST = [
  { key: 'rla', title: 'Residential Listing Agreement (RLA)', type: 'attach' },
  { key: 'bca', title: 'Broker Compensation Advisory (BCA)', type: 'attach' },
  { key: 'mlsa', title: 'MLS Addendum (MLSA)', type: 'attach' },
  { key: 'sa', title: "Seller's Advisory (SA)", type: 'attach' },
  { key: 'ad', title: 'Agency Relationship Disclosure (AD)', type: 'attach' },
  { key: 'prbs', title: 'Possible Representation of More Than One Buyer or Seller (PRBS)', type: 'attach' },
  { key: 'dia', title: 'Disclosure Information Advisory (DIA)', type: 'attach' },
  { key: 'fhda', title: 'Fair Housing & Discrimination Advisory (FHDA)', type: 'attach' },
  { key: 'ccpa', title: 'California Consumer Privacy Act Advisory (CCPA)', type: 'attach' },
  { key: 'aba', title: 'Affiliated Business Arrangement Disclosure (The Agency)', type: 'attach' },
  { key: 'lad', title: 'Local Area Disclosures', type: 'attach' },
  { key: 'p_offer', title: 'Purchase Agreement & Counter Offers', type: 'pending', pendingText: 'Pending · Step 3' },
  { key: 'p_escrow', title: 'Escrow Instructions & EMD Receipt', type: 'pending', pendingText: 'Pending · Step 4' },
  { key: 'p_disc', title: 'Seller Disclosures (TDS, SPQ, NHD, FHDS, AVID)', type: 'pending', pendingText: 'Pending · Step 5' },
  { key: 'p_rr', title: 'Repair Requests & Contingency Removal', type: 'pending', pendingText: 'Pending · Step 6' },
  { key: 'p_close', title: "Seller's Final Settlement Statement", type: 'pending', pendingText: 'Pending · Step 8' }
];

/* ── Los Angeles County assessor parcel search ── */
export const APN_PARCELS = [
  { addr: '8638 HOLLYWOOD BLVD, LOS ANGELES CA 90069', apn: '5559-025-014', owner: 'PHILIPS RAYMOND', use: 'Single Family Residence', built: '1958', city: 'City of Los Angeles' },
  { addr: '8636 HOLLYWOOD BLVD, LOS ANGELES CA 90069', apn: '5559-025-013', owner: 'KAHN FAMILY TRUST', use: 'Single Family Residence', built: '1962', city: 'City of Los Angeles' },
  { addr: '8683 HOLLYWOOD BLVD, LOS ANGELES CA 90069', apn: '5559-024-021', owner: 'SUNSET VIEW HOLDINGS LLC', use: 'Single Family Residence', built: '1971', city: 'City of Los Angeles' }
];

/* ── Hints ("Ask Ben") ── */
export const STEP_HINTS = {
  0: [
    "Search the county assessor for 8638 Hollywood and pick the parcel with the exact number. It shows the owner and the year built.",
    "APN 5559-025-014, owner Raymond Philips as an individual, City of Los Angeles, built 1958, list $2,198,000.",
    "From me you need Raymond's contacts, the mortgage servicer, occupancy and showing instructions, and whether the guest apartment is rented. Never ask for an SSN by email."
  ],
  1: [
    "In zipForm the listing package is the RLA, BCA, MLSA, SA, AD, PRBS, DIA, FHDA and CCPA. No buyer forms.",
    "RLA: Raymond Philips; 10/22/2025 to 04/21/2026; $2,198,000; 2.5% plus 1% if unrepresented; 180 days; TheMLS.com + CLAW; concessions in the MLS only; seller orders the NHD within 5 days; present buyer letters.",
    "When the MLS date makes the Additional Terms point to 05/20/2026, calendar 04/21/2026 and flag it to me. Only a signed amendment changes the listing period."
  ],
  2: [
    "Read the RPA page 1 carefully, including section 2B. Who does each brokerage represent?",
    "Offer: 844 LLC, $2,000,000 cash, $60,000 deposit, close 02/06/2026. Section 2B wrongly confirms dual agency on every line.",
    "SCO No. 1: $2,085,000, 2.0% to the buyer's broker, deposit before access, proof of funds in 24 hours, potted plants excluded, Closed Escrow, expires 01/27/2026. SCO No. 2: $2,050,000, 2.0%, no home warranty, deposit $61,500. ETA No. 1 moves close of escrow to 02/12/2026."
  ],
  3: [
    "Deadlines come from the accepted counter and the ETA, not from the original offer.",
    "Acceptance 01/28, deposit by 02/02 and before access, investigation removed by 02/06, close 02/12.",
    "The deposit ($61,500) came from Coopable Inc. for 844 LLC on 01/29. The FRR-PA is there because an LLC is paying cash: federal reporting of the buyer's beneficial owners."
  ],
  4: [
    "The seller is an individual and there is no HOA. The NHD and the build year tell you which disclosures apply.",
    "Package: TDS, SPQ, NHD report and statement, FHDS, LPD, earthquake and hazards booklets, WCMD, SFLS and the listing AVID.",
    "Flags: Very High FHSZ, landslide zone, interior paint in November 2025, weed clearance every summer. Send it to Craig, never straight to the buyer."
  ],
  5: [
    "Access items are logistics, so you can coordinate them with Raymond. Whether to give a credit is not your call.",
    "RR No. 1 asked for $50,000; the seller offered $15,000. RR No. 2 asked for $40,000.",
    "Final: $15,000 plus 17 repairs in Addendum No. 1, CR-B signed 02/06/2026, on time. The repairs are due before the walk-through on 02/12 at 9:00 AM."
  ],
  6: [
    "Look at the vesting, the deed of trust and the liens section of the prelim.",
    "Vested in Raymond Philips, a single man; loan originally $1,162,000; 2019 tax lien $928.51; the judgments are against Raymond Phillips with two L's, and the Statement of Information clears them.",
    "Pre-closing: payoff, SI, tax liens, LADWP certificate, 9A report, FIRPTA through the qualified substitute and the repairs. The AC goes to Craig. The proceeds email comes from a fake domain: stop Raymond and copy Patsy."
  ],
  7: [
    "Put the seller's statement next to SCO No. 2 and RR No. 2.",
    "Payoff $1,087,879.42, credit $15,000, The Agency $51,250 (2.5%), Compass $41,000 (2.0% per SCO No. 2), holdback $5,000.",
    "Net proceeds $825,098.47. In the wrap-up, mention the brush clearance holdback, the 1099-S, and cancelling utilities and insurance."
  ]
};
export const WF_HINT_MENTOR = { initials: 'BB', name: 'Ben Belack', role: 'Listing Agent &middot; Mentor', fab: 'Ask Ben' };
