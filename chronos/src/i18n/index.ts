import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import tr from './tr.json';
import en from './en.json';

i18next.use(initReactI18next).init({
  lng: 'tr',
  fallbackLng: 'tr',
  resources: {
    tr: { translation: tr },
    en: { translation: en },
  },
  interpolation: { escapeValue: false },
});

export default i18next;
