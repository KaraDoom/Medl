// Business details = details.js, with any value set in Vercel taking its place.
// Only the names listed here are ever sent to the browser. Secret keys are not in this list.
const defaults = require('../details.js');

const TEXT = {
  FIRM_NAME: 'companyName',
  GSTIN: 'gstin',
  BUSINESS_ADDRESS: 'registeredOffice',
  CONTACT_EMAIL: 'email',
  CONTACT_PHONE: 'phone',
  PRIVACY_CONTACT: 'privacyContact',
  POLICY_DATE: 'policyDate',
  RETENTION_PERIOD: 'retentionPeriod',
  HOW_PAID: 'howHealoIsPaid',
  REFUND_TERMS: 'refundTerms',
  LEGAL_TERMS: 'legalTerms',
  FORM_ENDPOINT: 'formEndpoint',
  GOOGLE_TAG_ID: 'googleTagId'
};

function load(env = process.env) {
  const text = (k) => String(env[k] || '').trim();
  const flag = (k, fallback) => (text(k) ? text(k).toLowerCase() === 'true' : fallback === true);

  const out = { ...defaults };
  for (const [key, field] of Object.entries(TEXT)) if (text(key)) out[field] = text(key);

  // The form switches itself on once the Google Sheet is connected. The URL and key stay on the server.
  if (!out.formEndpoint && text('GSHEET_URL') && text('GSHEET_SECRET')) out.formEndpoint = '/api/inquiry';

  out.paymentsEnabled = flag('PAYMENTS_ENABLED', defaults.paymentsEnabled);
  // "PayGlocal" reads PAYGLOCAL_ENABLED and PAYGLOCAL_LINK, and so on.
  out.paymentMethods = (defaults.paymentMethods || []).map((m) => {
    const id = m.name.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
    return { name: m.name, enabled: flag(id + '_ENABLED', m.enabled), link: text(id + '_LINK') || m.link };
  });
  if (text('OTHER_GATEWAY_NAME')) {
    out.paymentMethods.push({ name: text('OTHER_GATEWAY_NAME'), enabled: flag('OTHER_GATEWAY_ENABLED', false), link: text('OTHER_GATEWAY_LINK') });
  }
  return out;
}

module.exports = { load };
