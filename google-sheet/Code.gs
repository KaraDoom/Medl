/*
  Saves Healow website inquiries in this Google Sheet.
  1. In the Sheet: Extensions > Apps Script. Delete what is there, paste this file, save.
  2. Choose "setup" in the toolbar, press Run and allow access. Copy the key from the Execution log.
  3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app URL.
  4. In Vercel, add GSHEET_URL (the URL) and GSHEET_SECRET (the key), then redeploy.
*/
var TAB = 'Inquiries';
var HEADERS = ['Received', 'Status', 'Name', 'Specialty', 'Email', 'Phone', 'For whom', 'Date of birth', 'US state', 'Timeline', 'Consent given', 'Consent text version'];

function setup() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET_ID', SpreadsheetApp.getActiveSpreadsheet().getId());
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!props.getProperty('NOTIFY_EMAIL')) props.setProperty('NOTIFY_EMAIL', Session.getEffectiveUser().getEmail());
  tab_();
  console.log('GSHEET_SECRET = ' + props.getProperty('SECRET'));
  console.log('New inquiry alerts go to ' + props.getProperty('NOTIFY_EMAIL') + '. Change NOTIFY_EMAIL under Project Settings > Script Properties.');
}

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (!props.getProperty('SECRET') || d.secret !== props.getProperty('SECRET')) return reply_({ ok: false, error: 'wrong key' });

    lock.waitLock(10000);
    tab_().appendRow([new Date(), 'New'].concat([d.name, d.specialty, d.email, d.phone, d.patient, d.dob, d.state, d.timeline, d.consentAt, d.consentTextVersion].map(plain_)));
    SpreadsheetApp.flush();
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: 'not saved' });
  } finally {
    lock.releaseLock();
  }

  // The alert leaves out the patient's details on purpose. A failed alert never loses the inquiry.
  try {
    var to = props.getProperty('NOTIFY_EMAIL');
    if (to) MailApp.sendEmail(to, 'New Healow inquiry', 'A new inquiry is in your sheet:\n' + SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getUrl());
  } catch (err) { console.error(err); }
  return reply_({ ok: true });
}

// Text that starts like a formula is stored as plain text.
function plain_(v) {
  v = String(v == null ? '' : v).slice(0, 300);
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}

function tab_() {
  var book = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var sheet = book.getSheetByName(TAB) || book.insertSheet(TAB);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function reply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
