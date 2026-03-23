# 한국어 · Корей тили — React App

Кыргыз тилинде корей тилин үйрөнүүгө арналган толук React колдонмосу.

## Өзгөчөлүктөр

- 🔤 **Хангул** — үндүү + үнсүз тыбыштар, бассаң угасың
- 📚 **Сөздүк** — 200+ сөз, категория боюнча чыпкала, издөө
- 💬 **Сүйлөмдөр** — 30 негизги сүйлөм
- 🔢 **Сандар** — жергиликтүү + кытай-корей системасы
- ⚡ **Флэшкарт** — автоматтык алмашуу (3-12 сек), уктоо режими
- 🎯 **Тест** — хангул, сөздөр, сүйлөмдөр боюнча
- 🤖 **AI Сүйлөш** — Anthropic Claude менен реалдуу сүйлөшүү

## Жергиликтүү иштетүү

```bash
npm install
npm run dev
```

## Vercel-де жайгаштыруу

### 1-жол: GitHub аркылуу (сунуш кылынат)
1. Бул папканы GitHub-га жүктө
2. [vercel.com](https://vercel.com) сайтына кир
3. "New Project" → GitHub репону тандоо
4. Framework: **Vite** автоматтык аныкталат
5. Deploy басуу

### 2-жол: Vercel CLI аркылуу
```bash
npm install -g vercel
vercel
```

### 3-жол: Drag & Drop
1. `npm run build` иштет
2. `dist` папкасын [vercel.com/new](https://vercel.com/new) сайтына сүйрөп таш

## AI функциясы жөнүндө

AI Сүйлөш функциясы Anthropic API колдонот. Vercel-де иштеши үчүн браузер тарабынан түз API чалат. Продакшн үчүн API ключту сервер тарабына жылдырууну сунуш кылабыз.

## Структура

```
src/
├── components/
│   ├── HangulSection.jsx / .module.css
│   ├── VocabSection.jsx / .module.css
│   ├── PhrasesSection.jsx / .module.css
│   ├── NumbersSection.jsx / .module.css
│   ├── FlashcardSection.jsx / .module.css
│   ├── QuizSection.jsx / .module.css
│   └── AIChatSection.jsx / .module.css
├── data/
│   └── koreanData.js
├── hooks/
│   └── useSpeech.js
├── App.jsx / App.module.css
├── main.jsx
└── index.css
```
