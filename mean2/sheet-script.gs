/* גיליון התוצאות של שיעורי הבית, נוסח ב׳ (רוני מודן).
   מדביקים בגיליון: הרחבות ← Apps Script. פריסה ← פריסה חדשה ← אפליקציית אינטרנט, הרשאה: כל אחד.
   את הכתובת שמתקבלת שמים ב־SHEET_URL בקובץ mean2/src/homework.html. */
function doPost(e){
  var d=JSON.parse(e.postData.contents);
  var sh=SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if(sh.getLastRow()===0) sh.appendRow(['זמן','שם','משימה','ציון','מתוך','★','★★','★★★','★★★★','קוד']);
  sh.appendRow([new Date(d.when),String(d.name).slice(0,60),String(d.key).slice(0,20),d.score,d.of,d.l1,d.l2,d.l3,d.l4,String(d.code).slice(0,8)]);
  return ContentService.createTextOutput('ok');
}
