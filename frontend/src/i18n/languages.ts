export const LANGUAGE_KEY = 'tesda-track.language'

// Use each language's own name so the selector remains recognizable after switching.
const allLanguages = [
  { code: 'en', name: 'English' },
  { code: 'tl', name: 'Filipino' },
  { code: 'pam', name: 'Kapampangan' },
  { code: 'ceb', name: 'Cebuano / Binisaya' },
  { code: 'ilo', name: 'Ilokano' },
  { code: 'hil', name: 'Hiligaynon / Ilonggo' },
  { code: 'bcl', name: 'Bikol' },
  { code: 'war', name: 'Waray' },
  { code: 'pag', name: 'Pangasinan' },
] as const

export type Language = (typeof allLanguages)[number]['code']

// Keep draft dictionaries for later use; only these two languages are currently offered.
export const languages = allLanguages.filter(({ code }) => code === 'en' || code === 'tl')

export function isLanguage(value: unknown): value is Language {
  return languages.some(({ code }) => code === value)
}
