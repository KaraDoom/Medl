// Vercel runs this on every deploy: it puts the site in public/ with your current details.
const fs = require('fs');
const path = require('path');
const config = require('./lib/config.js').load();

const out = path.join(__dirname, 'public');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
fs.cpSync(path.join(__dirname, 'guides'), path.join(out, 'guides'), { recursive: true });
for (const f of ['index.html', 'prices.html', 'faq.html', 'pay.html', 'guides.html', 'guides.css', 'site.css', 'site.js', 'content.js', 'logo.svg']) fs.copyFileSync(path.join(__dirname, f), path.join(out, f));
fs.writeFileSync(path.join(out, 'details.js'), 'var HEALO = ' + JSON.stringify(config, null, 2) + ';\n');

const ready = config.paymentMethods.filter((m) => m.enabled && (m.link === 'invoice-lookup' || /^https:\/\//.test(m.link)));
console.log('Online payment: ' + (config.paymentsEnabled && ready.length ? 'ON (' + ready.map((m) => m.name).join(', ') + ')' : 'OFF, clients see "Call us"'));
for (const m of config.paymentMethods) if (m.enabled && !ready.includes(m)) console.warn('WARNING: ' + m.name + ' is enabled but its link is missing or does not start with https://');
if (config.paymentsEnabled && ready.some((m) => m.link === 'invoice-lookup') && !(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)) console.warn('WARNING: Razorpay is on but its keys are not set in Vercel.');
console.log('Inquiry form: ' + (config.formEndpoint ? 'ON, sends to ' + config.formEndpoint : 'OFF. Add GSHEET_URL and GSHEET_SECRET in Vercel'));
const demo = Object.keys(config).filter((k) => typeof config[k] === 'string' && (!config[k] || /demo/i.test(config[k])));
if (demo.length) console.warn('WARNING: still blank or demo: ' + demo.join(', '));
