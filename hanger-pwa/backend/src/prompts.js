function toUsableWardrobe(wardrobe, extraFields = []) {
  const fields = ["id", "category", "color", "style", "description", ...extraFields];
  return (wardrobe || []).map((item) => {
    const out = {};
    fields.forEach((f) => { out[f] = item[f]; });
    return out;
  });
}

export function itemAnalysisPrompt() {
  return `הסתכל בתמונה של פריט לבוש בודד. השב אך ורק ב-JSON גולמי, בלי טקסט נוסף ובלי גדרות markdown, במבנה הבא:
{"category":"outerwear|button_up|top|bottom|shoes","color":"שם צבע בעברית, מילה או שתיים","style":"casual|formal|sporty|smart-casual","description":"תיאור קצר בעברית עד 8 מילים","brand":"שם מותג רק אם לוגו או תווית ברורים לגמרי בתמונה, אחרת null","shop_similar":"עד 6 מילים בעברית על איפה בדרך כלל מוכרים סגנון כזה"}
הגדרות הקטגוריות: outerwear=מעיל/ז'קט, button_up=חולצה מכופתרת, top=חולצה רגילה או גופייה, bottom=כל סוג מכנס (ג'ינס, קצר, ארוך), shoes=נעליים.`;
}

export function lookPrompt(wardrobe, weather, occasion) {
  const usable = toUsableWardrobe(wardrobe);
  return `את/ה סטייליסט/ית אישי/ת. הארון כ-JSON: ${JSON.stringify(usable)}.
מזג אוויר: ${weather}. אירוע: ${occasion}.
בחר/י לוק שלם מהפריטים האלה בלבד (השתמש/י ב-id). השב אך ורק ב-JSON גולמי, בלי טקסט נוסף:
{"outer":"id או null","top":"id או null","bottom":"id או null","shoes":"id או null","note":"משפט סטיילינג חם בעברית, עד 25 מילים"}
outer יכול להיות outerwear או button_up. השתמש ב-null לשכבה בלי פריט מתאים. אל תמציא id שלא קיים בארון.`;
}

export function fitCheckPrompt(shopItem, wardrobe, shopSize) {
  const usable = toUsableWardrobe(wardrobe, ["brand"]);
  return `מישהו שוקל לקנות את הפריט הזה: ${JSON.stringify(shopItem)}${shopSize ? `, מידה שנבדקת: ${shopSize}` : ""}.
הארון הקיים שלו: ${JSON.stringify(usable)}.
העריכ/י אם זו תוספת טובה. השב/י אך ורק ב-JSON גולמי, בלי טקסט נוסף:
{"score":number מ-1 עד 10,"verdict":"פסיקה קצרה בעברית, 3-6 מילים, למשל 'תוספת מצוינת' או 'עדיף לוותר'","reason":"עד 30 מילים בעברית שמסבירות למה, כולל עם מה זה משתלב","similar_to":"id של הפריט הקיים הכי דומה בארון, או null","similar_to_note":"עד 15 מילים בעברית איך הוא דומה או שונה מהפריט הזה","size_note":"עד 20 מילים בעברית עם התייחסות כללית וזהירה למידה, ${shopSize ? `בהתבסס על מידה ${shopSize}` : "רק אם אפשר להעריך משהו כללי"}, ואם אין מספיק מידע אמור/י שכדאי למדוד","pairs_with":["id-ים מהארון שמתאימים היטב, עד 3"]}`;
}
