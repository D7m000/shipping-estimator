import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from './locales/ar/common.json'
import en from './locales/en/common.json'

const savedLang = localStorage.getItem('le_lang') || 'en'

// Sync HTML attributes immediately on init
document.documentElement.lang = savedLang
document.documentElement.dir  = savedLang === 'ar' ? 'rtl' : 'ltr'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

// Keep HTML in sync whenever language changes
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
  document.documentElement.dir  = lng === 'ar' ? 'rtl' : 'ltr'
  localStorage.setItem('le_lang', lng)
})

export default i18n
