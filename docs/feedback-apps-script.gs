/**
 * Guest feedback receiver for https://www.baanpermsook.com/feedback.html
 *
 * Paste this whole file into the Apps Script editor of the "ความเห็นลูกค้า"
 * Google Sheet (Extensions → Apps Script), then Deploy → New deployment →
 * Web app, "Execute as: Me", "Who has access: Anyone". Copy the /exec URL into
 * data-endpoint on the form in src/feedback.html. Full steps: docs/feedback-form.md
 *
 * Each submission becomes one row. When the overall score is 1-3 an e-mail goes
 * to the Sheet owner so the manager can call the guest back the same day.
 * (Every guest is shown the Google review button afterwards, whatever score
 * they gave — filtering who gets asked for a review breaks Google's policy.)
 */

var SHEET_NAME = 'ความเห็น';
var ALERT_AT_OR_BELOW = 3;

var COLUMNS = [
  ['ts',          'เวลาที่ส่ง'],
  ['overall',     'คะแนนรวม'],
  ['clean',       'ความสะอาด'],
  ['room',        'ห้องพัก'],
  ['breakfast',   'อาหารเช้า'],
  ['staff',       'พนักงาน'],
  ['parking',     'ที่จอดรถ'],
  ['value',       'ความคุ้มค่า'],
  ['comment',     'ความเห็น'],
  ['stay_date',   'วันที่เข้าพัก'],
  ['room_no',     'ห้อง'],
  ['lang',        'ภาษา'],
  ['source',      'ที่มา']
];

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: real guests never see or fill this field.
    if (d.website) return json_({ ok: true });

    var overall = score_(d.overall);
    if (!overall) return json_({ ok: false, error: 'overall score required' });

    var row = [
      new Date(),
      overall,
      score_(d.clean), score_(d.room), score_(d.breakfast),
      score_(d.staff), score_(d.parking), score_(d.value),
      text_(d.comment, 2000),
      text_(d.stay_date, 20),
      text_(d.room_no, 20),
      text_(d.lang, 5),
      text_(d.source, 30)
    ];

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet_().appendRow(row);
    } finally {
      lock.releaseLock();
    }

    if (overall <= ALERT_AT_OR_BELOW) alert_(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Run this ONCE from the editor (pick "setup" in the function dropdown → Run).
// It makes Google ask for the Sheets + Gmail permissions; a web-app deploy on
// its own does not, and every submission then fails with an authorization error.
function setup() {
  sheet_();
  Logger.log('Sheet ready. Mail quota left today: ' + MailApp.getRemainingDailyQuota());
}

// Visiting the /exec URL in a browser shows this; handy to confirm the deploy.
function doGet() {
  return json_({ ok: true, service: 'baanpermsook feedback' });
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS.map(function (c) { return c[1]; }));
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
  }
  return sh;
}

function alert_(row) {
  var to = Session.getEffectiveUser().getEmail();
  if (!to) return;
  var lines = COLUMNS.map(function (c, i) {
    var v = row[i];
    return c[1] + ': ' + (v === '' || v === null ? '-' : v);
  });
  MailApp.sendEmail(
    to,
    '[บ้านเพิ่มสุข] ความเห็นลูกค้า ' + row[1] + ' ดาว — ควรติดต่อกลับ',
    lines.join('\n') + '\n\nดูทั้งหมด: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  );
}

function score_(v) {
  var n = parseInt(v, 10);
  return n >= 1 && n <= 5 ? n : '';
}

function text_(v, max) {
  var s = String(v == null ? '' : v).trim().slice(0, max);
  // Stop a leading = + - @ being read as a Sheets formula.
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
