# האתר של Glowboard

אתר סטטי, בלי תלויות. צריך רק Node.

- `config.json`: כתובת האתר (`base`). כשיש דומיין משנים כאן בלבד, ובונים מחדש.
- `googleVerification`: הקוד מ-Google Search Console (רק מה שבתוך content).
- `content/N-slug.html`: מאמר. שורה ראשונה היא JSON עם הכותרות, והשאר הוא הטקסט.
  `[[toc]]` יוצר תוכן עניינים, `[[cta:כותרת|טקסט]]` יוצר קופסת הורדה.
- מאמר שמתעדכן: מוסיפים לשורת ה-JSON `"updated":"2027-02-01"`. מאמר חדש: `"date":"2027-01-10"`.

- `content/privacy.txt` ו-`terms.txt`: הנוסח באנגלית. `privacy.he.txt` ו-`terms.he.txt`: התרגום לעברית (עמודים ב-`he/`). משנים תמיד את שניהם יחד.

בנייה: `node _src/build.mjs`. הקבצים נכתבים לתיקייה הראשית, כולל sitemap.xml.

לא למחוק את ההפניה מ-`#privacy` ו-`#terms` בדף הבית: ה-App Store מקשר אליהם.
