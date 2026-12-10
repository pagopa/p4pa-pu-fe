import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import lang from './lang';

export const fallbackLang = 'it';

const DETECTION_OPTIONS = {
  order: ['querystring', 'navigator'],
  caches: []
};

await i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    detection: DETECTION_OPTIONS,
    fallbackLng: fallbackLang,
    // i18next 27+ treats an empty translation as missing and falls back to the
    // key; these keys are intentionally empty (empty input placeholders).
    returnEmptyString: true,
    resources: {
      it: {
        translation: lang.it.translation
      }
    }
  });

export default i18n;
