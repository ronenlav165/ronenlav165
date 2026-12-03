# 🐠 מעקב מדיות פילטר אקווריום - Juwel Bioflow M

אפליקציה מקומית לניהול מועדי החלפת מדיות בפילטר Juwel Bioflow M, עם תצוגה ויזואלית של הפילטר וסנכרון אוטומטי ל-Google Calendar (כולל תזכורות יום לפני).

## תכונות

### הכרחיות
- 📊 דשבורד עם תצוגת SVG של 5 סלי הפילטר, צבועים לפי סטטוס (תקין/בקרוב/פג תוקף)
- 🧽 ניהול 5 מדיות סטנדרטיות: bioPad, bioCarb, bioPlus Coarse, bioPlus Fine, Nitrax
- 📅 כפתור "החלפתי" שמאפס טיימר ומעדכן אירוע ביומן
- 🔔 סנכרון אוטומטי ל-Google Calendar עם תזכורת מייל יום לפני המועד
- ⚠️ מניעת החלפת ספוגים כחולים + Cirax באותו יום (לפי הוראת היצרן)
- 💾 שמירת היסטוריית החלפות ב-SQLite מקומי

### אופציונליות (כיבוי/הפעלה ב-UI)
- Cirax (12 חודשים)
- Amorax (3 חודשים)
- Carbax (חודשיים)
- Phorax (שבועיים)

## מדיות ומרווחים (מתוך מדריך היצרן)

| מדיה | קטגוריה | מרווח החלפה |
|---|---|---|
| bioPad | הכרחי | שבוע |
| bioCarb | הכרחי | 4–6 שבועות |
| bioPlus Coarse | הכרחי | 6–12 שבועות |
| bioPlus Fine | הכרחי | 3–9 חודשים |
| Nitrax | הכרחי | 8 שבועות |
| Cirax | אופציונלי | 12 חודשים |
| Amorax | אופציונלי | 3 חודשים |
| Carbax | אופציונלי | חודשיים |
| Phorax | אופציונלי | שבועיים |

## התקנה

```bash
npm install
npm start
```

האפליקציה תרוץ על http://localhost:3000

## חיבור ל-Google Calendar

1. היכנס ל-Google Cloud Console (https://console.cloud.google.com/)
2. צור פרויקט חדש והפעל את **Google Calendar API**
3. ב-"Credentials" צור **OAuth client ID** מסוג **Desktop app**
4. הורד את קובץ ה-JSON ושמור אותו בשם `credentials.json` בתיקיית הפרויקט
5. הוסף `http://localhost:3000/api/google/callback` כ-Redirect URI מורשה
6. הרץ את האפליקציה ולחץ "חיבור ל-Google" בכותרת
7. אשר הרשאות - הקובץ `token.json` יישמר אוטומטית

## מבנה הפרויקט

```
.
├── server.js          # שרת Express + API + cron יומי
├── media.js           # הגדרת המדיות והמרווחים
├── db.js              # SQLite (better-sqlite3)
├── calendar.js        # אינטגרציית Google Calendar
├── public/
│   ├── index.html     # ממשק
│   ├── styles.css
│   └── app.js         # לוגיקת frontend + רנדור SVG
└── data.db            # נוצר אוטומטית
```

## מקור המידע
המרווחים נלקחו מתוך מדריך התחזוקה הרשמי של JUWEL Filter System.
