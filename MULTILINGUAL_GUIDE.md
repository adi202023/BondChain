# Multilingual Support Guide

## Overview
BondChain now supports multiple languages with a comprehensive translation system. The system is designed to be easily extensible.

## Supported Languages
- **English (en)** - Default
- **Hindi (hi)** - हिंदी
- **Marathi (mr)** - मराठी

## Features Added

### 1. Language Switcher
- Located in the navbar (Globe icon)
- Click to switch between languages
- Language preference is saved in localStorage
- Visual indicator shows current language

### 2. Translation System
- Centralized translation file: `lib/translations.ts`
- Context-based translation hook: `useLanguage()`
- Automatic fallback to English if translation missing

### 3. Professional Navbar Enhancements
- **Quick Stats**: Portfolio value and balance display
- **Notifications**: Notification bell with dropdown (ready for future notifications)
- **Language Switcher**: Easy language selection
- **Logo**: Shield icon representing security and trust

## Usage in Components

```tsx
import { useLanguage } from "@/lib/languageContext"

function MyComponent() {
  const { t, language, setLanguage } = useLanguage()
  
  return (
    <div>
      <h1>{t("home.heroTitle")}</h1>
      <p>Current language: {language}</p>
      <button onClick={() => setLanguage("hi")}>Switch to Hindi</button>
    </div>
  )
}
```

## Adding New Translations

1. Open `lib/translations.ts`
2. Add translation keys to all language objects (en, hi, mr)
3. Use the key in components: `t("your.key.here")`

Example:
```typescript
// In translations.ts
en: {
  newSection: {
    title: "New Title",
    description: "New Description"
  }
},
hi: {
  newSection: {
    title: "नया शीर्षक",
    description: "नया विवरण"
  }
}
```

## Current Translation Coverage

✅ **Fully Translated:**
- Navbar (navigation, language switcher, notifications)
- Home page (hero, steps, CTA)
- Buy Modal (all labels and messages)

🔄 **Partially Translated (ready for extension):**
- Bonds page
- Dashboard page
- Bond detail page

## Extending Translations

To add translations to other pages:

1. Import `useLanguage` hook
2. Replace hardcoded strings with `t("key.path")`
3. Add keys to `lib/translations.ts` for all languages

Example for bonds page:
```tsx
const { t } = useLanguage()
<h1>{t("bonds.title")}</h1>
<p>{t("bonds.subtitle")}</p>
```

## Notes

- All translations are already defined in `lib/translations.ts`
- The system gracefully falls back to English if a translation is missing
- Language preference persists across page reloads
- The translation system is type-safe and easy to extend

