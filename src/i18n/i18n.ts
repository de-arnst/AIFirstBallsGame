export type Locale = 'ru' | 'en';

const STORAGE_KEY = 'locale';

const translations = {
  ru: {
    startDescription:
      'Загрузите картинку — она будет скрыта цветными шариками. Стреляйте шариками того же цвета, чтобы убрать их с поля.',
    previewPlaceholder: 'Превью картинки',
    uploadImage: 'Загрузить картинку',
    play: 'Играть',
    delete: 'Удалить',
    saveImageError: 'Не удалось сохранить картинку',
    previewAlt: 'Превью картинки',
    victoryTitle: 'Победа!',
    victoryDescription: 'Все шарики убраны с поля. Картинка полностью открыта!',
    playAgain: 'Играть снова',
    menu: 'В меню',
    ballsCount: 'Шариков: {count}',
  },
  en: {
    startDescription:
      'Upload an image — it will be hidden behind colored bubbles. Shoot matching colors to clear the field.',
    previewPlaceholder: 'Image preview',
    uploadImage: 'Upload image',
    play: 'Play',
    delete: 'Delete',
    saveImageError: 'Failed to save image',
    previewAlt: 'Image preview',
    victoryTitle: 'Victory!',
    victoryDescription: 'All bubbles cleared. The image is fully revealed!',
    playAgain: 'Play again',
    menu: 'Main menu',
    ballsCount: 'Bubbles: {count}',
  },
} as const;

export type TranslationKey = keyof typeof translations.ru;

function loadLocale(): Locale {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'en' || stored === 'ru') return stored;
  return 'ru';
}

let currentLocale: Locale = loadLocale();
const listeners = new Set<() => void>();

document.documentElement.lang = currentLocale;

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  if (locale === currentLocale) return;
  currentLocale = locale;
  localStorage.setItem(STORAGE_KEY, locale);
  document.documentElement.lang = locale;
  for (const listener of listeners) listener();
}

export function onLocaleChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  let text: string = translations[currentLocale][key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
