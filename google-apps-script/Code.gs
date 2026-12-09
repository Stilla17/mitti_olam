/**
 * Mitti Olam — saytdagi arizalarni shu Google Sheets jadvaliga yozadi.
 * O'rnatish: google-apps-script/README.md
 */

const HEADERS = ['№', 'Sana va vaqt', 'Ism-familiya', 'Farzand yoshi', 'Telefon', 'Tuman', 'Holat', 'Izoh'];
const COLUMN_WIDTHS = [50, 150, 220, 110, 170, 180, 170, 280];
const AGES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12+'];

// Holat ustuni: [qiymat, fon rangi, matn rangi]
const STATUSES = [
  ['Yangi', '#fff1c7', '#8a6100'],
  ["Qo'ng'iroq qilindi", '#dcf1ff', '#0b5c99'],
  ['Sotib oldi', '#d4f6ec', '#11734f'],
  ['Rad etdi', '#ffe1dc', '#a32631'],
];

const COLORS = {
  header: '#6d4df2',
  headerText: '#ffffff',
  rowEven: '#f6f3ff',
  rowOdd: '#ffffff',
};

/** Jadval ochilganda yuqorida "Mitti Olam" menyusi chiqadi. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('📚 Mitti Olam')
    .addItem('Jadvalni bezash', 'setupSheet')
    .addToUi();
}

function getSheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

/** Jadvalni chiroyli ko'rinishga keltiradi. Bir marta qo'lda ishga tushiring (yoki menyudan). */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone('Asia/Tashkent');

  const sheet = getSheet_();
  const cols = HEADERS.length;
  sheet.setName('Arizalar');
  sheet.setTabColor(COLORS.header);
  sheet.setHiddenGridlines(true);

  // Ortiqcha ustunlarni olib tashlash
  if (sheet.getMaxColumns() > cols) sheet.deleteColumns(cols + 1, sheet.getMaxColumns() - cols);

  // Sarlavha qatori
  sheet
    .getRange(1, 1, 1, cols)
    .setValues([HEADERS])
    .setBackground(COLORS.header)
    .setFontColor(COLORS.headerText)
    .setFontWeight('bold')
    .setFontSize(11)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setWrap(true);
  sheet.setRowHeight(1, 44);
  sheet.setFrozenRows(1);
  COLUMN_WIDTHS.forEach(function (width, i) {
    sheet.setColumnWidth(i + 1, width);
  });

  // Mavjud qatorlarni ham bezash
  const lastRow = sheet.getLastRow();
  for (let row = 2; row <= lastRow; row++) formatRow_(sheet, row);

  // Navbatma-navbat rangli qatorlar (faqat to'ldirilgan qatorlarga)
  sheet.getBandings().forEach(function (b) {
    b.remove();
  });
  sheet
    .getRange(1, 1, Math.max(lastRow, 2), cols)
    .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false)
    .setHeaderRowColor(COLORS.header)
    .setFirstRowColor(COLORS.rowOdd)
    .setSecondRowColor(COLORS.rowEven);

  // Holat ustuni ranglari
  const statusRange = sheet.getRange(2, 7, sheet.getMaxRows() - 1, 1);
  const rules = STATUSES.map(function (s) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(s[0])
      .setBackground(s[1])
      .setFontColor(s[2])
      .setBold(true)
      .setRanges([statusRange])
      .build();
  });
  sheet.setConditionalFormatRules(rules);
}

/** Bitta ma'lumot qatorini bezaydi: format, tekislash, Holat ro'yxati. */
function formatRow_(sheet, row) {
  const cols = HEADERS.length;
  sheet.setRowHeight(row, 32);
  sheet.getRange(row, 1, 1, cols).setVerticalAlignment('middle').setFontSize(10);
  sheet.getRange(row, 1).setHorizontalAlignment('center').setFontColor('#8a85a8');
  sheet.getRange(row, 2).setNumberFormat('dd.mm.yyyy hh:mm').setHorizontalAlignment('center');
  sheet.getRange(row, 3).setFontWeight('bold');
  sheet.getRange(row, 4).setHorizontalAlignment('center');
  sheet
    .getRange(row, 7)
    .setHorizontalAlignment('center')
    .setDataValidation(
      SpreadsheetApp.newDataValidation()
        .requireValueInList(
          STATUSES.map(function (s) {
            return s[0];
          }),
          true
        )
        .setAllowInvalid(false)
        .build()
    );
  sheet.getRange(row, 8).setWrap(true);
}

/** Sayt formasi shu yerga yuboradi. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Botlar uchun tuzoq maydoni to'ldirilgan bo'lsa — yozmaymiz
    if (data.website) return json_({ ok: true });

    const name = clean_(data.name, 80);
    const age = clean_(data.age, 5);
    const district = clean_(data.district, 80);
    const digits = String(data.phone || '')
      .replace(/\D/g, '')
      .replace(/^998(?=\d{9}$)/, '');

    if (name.length < 3 || AGES.indexOf(age) === -1 || digits.length !== 9 || district.length < 2) {
      return json_({ ok: false, error: 'validation' });
    }
    const phone =
      '+998 ' + digits.slice(0, 2) + ' ' + digits.slice(2, 5) + ' ' + digits.slice(5, 7) + ' ' + digits.slice(7);

    const sheet = getSheet_();
    if (sheet.getRange(1, 1).getValue() !== HEADERS[0]) setupSheet();

    const row = sheet.getLastRow() + 1;
    // "'" belgisi — Sheets qiymatni formula yoki son deb o'qimasligi uchun
    sheet
      .getRange(row, 1, 1, HEADERS.length)
      .setValues([[row - 1, new Date(), safe_(name), "'" + age, "'" + phone, safe_(district), 'Yangi', '']]);
    formatRow_(sheet, row);

    // Rangli qatorlarni yangi qatorgacha cho'zish
    const banding = sheet.getBandings()[0];
    if (banding && banding.getRange().getLastRow() < row) {
      banding.setRange(sheet.getRange(1, 1, row, HEADERS.length));
    }

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Brauzerda URL ochilganda ishlayotganini ko'rsatadi. */
function doGet() {
  return json_({ ok: true, message: 'Mitti Olam arizalar qabul qilinmoqda' });
}

function clean_(value, max) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';
}

/** =, +, -, @ bilan boshlangan matn formula bo'lib qolmasin. */
function safe_(text) {
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
