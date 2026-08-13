# HANGER — הארון הדיגיטלי החכם

אפליקציית PWA (React + Vite) עם backend קטן (Node + Express) שמפריד בין הלקוח לבין מפתח ה-API.

```
hanger-pwa/
  frontend/   # React + Vite + Tailwind, מותקן כ-PWA
  backend/    # Express, מחזיק את מפתח ה-API ופונה ל-Gemini בשם הלקוח
```

## איך זה עובד

- **frontend** לא נוגע ב-API של Gemini ישירות. הוא שולח בקשות ל-backend שלנו (`/api/analyze`, `/api/style`), ומקבל בחזרה JSON מוכן.
- **backend** מחזיק את `GEMINI_API_KEY` כמשתנה סביבה בצד השרת בלבד, קורא ל-**Google Gemini** (מודל `gemini-2.5-flash`, שתומך גם בתמונות), ומחזיר תוצאה נקייה. המפתח **אף פעם** לא מגיע לדפדפן.
- **למה Gemini ולא Claude?** ל-Google AI Studio יש טייר חינמי אמיתי (בלי כרטיס אשראי) עם מגבלת קצב שימוש, מה שמתאים לפרויקט אישי כמו זה בלי לשלם. אם בעתיד תרצה לעבור בחזרה ל-Claude של Anthropic — צריך רק להחליף את `backend/src/geminiClient.js` בקריאה מקבילה ל-Anthropic SDK; שאר האפליקציה לא תשתנה.
- **הארון עצמו** נשמר ב-`localStorage` של הדפדפן (במקום `window.storage` שעבד רק בתצוגה המקדימה של קלוד) — כך שהוא נשמר גם באפליקציה עצמאית, אבל רק במכשיר/דפדפן הספציפי שבו משתמשים (אין סנכרון בין מכשירים בשלב הזה).

---

## שלב 1: השגת מפתח API חינמי מ-Google Gemini

1. היכנס ל-[aistudio.google.com/apikey](https://aistudio.google.com/apikey) עם חשבון Google (אין צורך בחשבון נפרד — כל Gmail עובד).
2. לחץ **Create API key** (או **Get API key**).
3. בחר פרויקט Google Cloud קיים, או תן ל-Google ליצור אחד אוטומטית עבורך.
4. המפתח ייווצר מיד ומוצג על המסך — הוא נראה כך: `AIzaSy...`. העתק אותו.
5. **אין צורך בכרטיס אשראי** בשביל הטייר החינמי. יש מגבלת קצב שימוש (כמות בקשות לדקה/ליום) שמתעדכנת מדי פעם — לשימוש אישי באפליקציה כמו HANGER זה יותר ממספיק.

**חשוב לדעת על הטייר החינמי:** Google עשויה להשתמש בנתונים שנשלחים דרך המפתח החינמי (כולל תמונות) לשיפור המוצרים שלה, בניגוד למפתח בתשלום. אם זה משנה לך (למשל בגלל תמונות אישיות של בגדים), שווה לקרוא את מדיניות הפרטיות העדכנית ב-Google AI Studio לפני שממשיכים.

**חשוב:** לעולם אל תשים את המפתח הזה בקוד הפרונטאנד, ואל תעלה אותו ל-git. הוא שייך אך ורק ל-`backend/.env`.

---

## שלב 2: הרצה מקומית

צריך שני טרמינלים פתוחים במקביל — אחד ל-backend ואחד ל-frontend.

### Backend

```bash
cd hanger-pwa/backend
cp .env.example .env
# ערוך את .env והדבק את המפתח:
# GEMINI_API_KEY=AIza...

npm install
npm run dev
```

השרת יעלה על `http://localhost:3001`. אפשר לבדוק שהוא חי עם:

```bash
curl http://localhost:3001/health
# {"ok":true}
```

### Frontend

בטרמינל נפרד:

```bash
cd hanger-pwa/frontend
cp .env.example .env
# ברירת המחדל כבר מצביעה ל-backend המקומי:
# VITE_API_BASE_URL=http://localhost:3001

npm install
npm run dev
```

הדפדפן ייפתח (או תיכנס ידנית) לכתובת שמודפסת בטרמינל — בדרך כלל `http://localhost:5173`.

עכשיו האפליקציה עובדת מקומית באופן מלא: הוספת פריט, קבלת לוק, ובדיקת קניה — כולם עוברים דרך ה-backend שלך.

---

## שלב 3: התקנה כ-PWA ("הוסף למסך הבית")

כדי לבדוק את חוויית ההתקנה בפועל (לא רק בפיתוח מקומי דרך `npm run dev`), עדיף לבנות גרסת production ולהריץ אותה:

```bash
cd hanger-pwa/frontend
npm run build
npm run preview
```

זה מדמה יותר טוב את הגרסה הסופית (Service Worker, manifest וכו').

- **אנדרואיד / כרום:** תפריט ⋮ → "התקן אפליקציה" / "הוסף למסך הבית".
- **iPhone / ספארי:** כפתור השיתוף (הריבוע עם החץ) → "הוסף למסך הבית". ל-iOS *חייבים* להריץ את האתר תחת **HTTPS** (או `localhost`) כדי שזה יעבוד — זה מתקיים אוטומטית בפריסה בענן (שלב 4).

---

## שלב 4: פריסה בחינם

הרעיון: **frontend** ב-Vercel או Netlify (סטטי), **backend** ב-Render או Railway (שרת Node חי). שני הצדדים חייבים HTTPS כדי ש-PWA תעבוד כמו שצריך ב-iOS, ושתי הפלטפורמות נותנות את זה אוטומטית.

### 4א. פריסת ה-backend (Render — נבחר לדוגמה)

1. דחוף את הריפו ל-GitHub (אם עוד לא).
2. ב-[render.com](https://render.com) → **New** → **Web Service** → חבר את הריפו.
3. הגדרות:
   - **Root Directory:** `hanger-pwa/backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. תחת **Environment** הוסף משתני סביבה:
   - `GEMINI_API_KEY` = המפתח מ-aistudio.google.com/apikey
   - `CORS_ORIGIN` = כתובת ה-frontend שתקבל בשלב 4ב (אפשר להשלים אחרי — ר' הערה למטה)
5. Deploy. תקבל כתובת כמו `https://hanger-backend.onrender.com`. ודא ש-`/health` עונה.

**Railway** דומה: New Project → Deploy from GitHub → הגדר Root Directory `hanger-pwa/backend`, Start Command `npm start`, ואותם משתני סביבה.

> ⚠️ בטיר החינמי של Render השרת "נרדם" אחרי חוסר פעילות והבקשה הראשונה אחרי שינה לוקחת כ-30-60 שניות להתעורר. זה תקין להתנסות אישית; אם זה מפריע, Railway בדרך כלל פחות "מרדים" בטיר החינמי (בכפוף לתנאים המשתנים של כל פלטפורמה).

### 4ב. פריסת ה-frontend (Vercel — נבחר לדוגמה)

1. ב-[vercel.com](https://vercel.com) → **Add New** → **Project** → חבר את אותו ריפו.
2. הגדרות:
   - **Root Directory:** `hanger-pwa/frontend`
   - **Framework Preset:** Vite (מזוהה אוטומטית)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. תחת **Environment Variables** הוסף:
   - `VITE_API_BASE_URL` = כתובת ה-backend מ-4א, למשל `https://hanger-backend.onrender.com`
4. Deploy. תקבל כתובת כמו `https://hanger.vercel.app`.

**Netlify** דומה: New site from Git → Base directory `hanger-pwa/frontend`, Build command `npm run build`, Publish directory `hanger-pwa/frontend/dist`, ואותו משתנה `VITE_API_BASE_URL`.

### 4ג. סגירת המעגל: CORS

עכשיו שיש לך את כתובת ה-frontend הסופית, חזור להגדרות ה-backend (Render/Railway) ועדכן את `CORS_ORIGIN` לכתובת המדויקת (למשל `https://hanger.vercel.app`, בלי `/` בסוף), ו-**redeploy** את ה-backend. זה מגביל את מי שמורשה לקרוא ל-API שלך.

אם משאירים `CORS_ORIGIN` ריק, ה-backend מקבל בקשות מכל מקור — נוח לבדיקות, אבל פחות מומלץ לטווח ארוך כי כל אתר יכול לצרוך את מכסת ה-API שלך.

### 4ד. בדיקה סופית

היכנס לכתובת ה-frontend מהטלפון, נסה להוסיף פריט (זה חייב לעבוד — זו הבדיקה שה-backend וה-CORS מוגדרים נכון), ואז נסה "הוסף למסך הבית".

---

## פתרון תקלות נפוצות

| תסמין | סיבה סבירה |
|---|---|
| "לא הצלחתי להתחבר לשרת" בפרונט | `VITE_API_BASE_URL` שגוי, או ה-backend לא רץ/עדיין "מתעורר" |
| שגיאת CORS בקונסולת הדפדפן | `CORS_ORIGIN` בבק-אנד לא תואם את כתובת הפרונט המדויקת |
| "GEMINI_API_KEY לא מוגדר בשרת" | שכחת להגדיר את משתנה הסביבה בפלטפורמת הפריסה, או ב-`.env` מקומי |
| "הבקשה נחסמה על ידי מנגנון הבטיחות" | Gemini חסם את הבקשה (סינון בטיחות); נסה תמונה/טקסט אחרים |
| שגיאת "quota" / "rate limit" מה-Gemini | חרגת ממגבלת הטייר החינמי (בקשות לדקה/ליום) — המתן קצת ונסה שוב, או בדוק את המגבלות העדכניות ב-Google AI Studio |
| "הוסף למסך הבית" לא מופיע ב-iPhone | האתר לא רץ תחת HTTPS (חובה ל-iOS; `localhost` בפיתוח כן מותר) |
| הארון מתאפס בין מכשירים | צפוי — האחסון הוא `localStorage` מקומי לדפדפן, בלי סנכרון ענן |
