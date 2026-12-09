# Arizalarni Google Sheets'ga ulash

Sayt arizalarni to'g'ridan-to'g'ri Google jadvalga yozadi. Server kerak emas, faqat jadvalga
kichik skript qo'shiladi. Bir marta, taxminan 3 daqiqada sozlanadi.

## 1. Skriptni jadvalga qo'shish

1. Jadvalni oching:
   https://docs.google.com/spreadsheets/d/1co31BAKa3eoPGlLonsmfkZ7a2mPLZi_-XGTS_DSEEmA/edit
2. Yuqori menyudan **Kengaytmalar → Apps Script** (*Extensions → Apps Script*) ni bosing.
3. Ochilgan oynadagi `Code.gs` faylidagi hamma narsani o'chiring va shu papkadagi
   [Code.gs](Code.gs) ichidagi kodni to'liq joylashtiring. **Saqlash** (💾) ni bosing.

## 2. Jadvalni bezash

1. Yuqoridagi funksiyalar ro'yxatidan **`setupSheet`** ni tanlab, **Run / Ishga tushirish** ni bosing.
2. Google ruxsat so'raydi: **Review permissions** → hisobingizni tanlang →
   **Advanced → Go to ... (unsafe)** → **Allow**. Bu sizning o'z skriptingiz, shuning uchun xavfsiz.
3. Jadvalga qayting: sarlavhalar, ustun kengliklari, ranglar va **Holat** ro'yxati tayyor bo'ladi.
   Jadvalni keyingi safar ochganingizda yuqorida **📚 Mitti Olam → Jadvalni bezash** menyusi ham chiqadi.

> Birinchi varaqning (sheet) 1-qatori sarlavhaga almashtiriladi. Varaq bo'sh bo'lsa, hech narsa yo'qolmaydi.

## 3. Web app sifatida chiqarish

1. Apps Script oynasida o'ng yuqoridan **Deploy → New deployment** ni bosing.
2. ⚙️ belgisidan **Web app** ni tanlang.
3. Quyidagicha sozlang:
   - **Execute as:** *Me*
   - **Who has access:** *Anyone*. Aynan *Anyone* bo'lishi shart, aks holda sayt yozolmaydi.
4. **Deploy** ni bosing va chiqqan **Web app URL** ni nusxalang. U
   `https://script.google.com/macros/s/.../exec` ko'rinishida bo'ladi.

## 4. URL'ni saytga qo'yish

[src/config.ts](../src/config.ts) faylini oching va URL'ni qo'ying:

```ts
export const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/.../exec'
```

So'ng saytni qayta deploy qiling: `git push` yoki `vercel --prod`.

## Tekshirish

- Web app URL'ni brauzerda oching. `{"ok":true,...}` chiqishi kerak.
- Saytda formani to'ldiring. Jadvalda yangi qator **Yangi** holati bilan paydo bo'ladi.

## Jadval bilan ishlash

| Ustun | Nima |
|---|---|
| № | Ariza tartib raqami |
| Sana va vaqt | Toshkent vaqti bilan |
| Ism-familiya, Farzand yoshi, Telefon, Tuman | Formadan |
| **Holat** | Ro'yxatdan tanlanadi: *Yangi* (sariq), *Qo'ng'iroq qilindi* (ko'k), *Sotib oldi* (yashil), *Rad etdi* (qizil) |
| Izoh | Operator o'z izohini yozadi |

## Skriptni o'zgartirsangiz

**Deploy → Manage deployments** → ✏️ → **Version: New version** → **Deploy** ni bosing.
Shunda URL o'zgarmaydi. Agar *New deployment* qilsangiz, yangi URL chiqadi va uni `src/config.ts` ga qayta qo'yishingiz kerak bo'ladi.
