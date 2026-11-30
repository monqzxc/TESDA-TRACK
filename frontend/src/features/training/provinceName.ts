// The training and the assessment lists spell some provinces differently ("CaMaNaVa" and "CAMANAVA", "Manila City" and
// "City of Manila"), which listed them twice in the Province filter and split their centers (QA-2026-11-29-N5). Every
// center's province is read through provinceName, so each has one spelling. Names are only re-spelled, or replaced by
// the same place's current name; places that merely overlap stay apart.

const SMALL_WORDS = new Set(['de', 'del', 'of', 'y'])

// Folded spellings whose name isn't plain title case, or that another list calls something else.
const NAMES: Readonly<Record<string, string>> = {
  // TESDA's NCR districts, named after their cities.
  camanava: 'CAMANAVA',
  muntiparlastapat: 'MUNTIPARLASTAPAT',
  pamamarisan: 'PAMAMARISAN',
  pasmak: 'Pasay-Makati',
  'manila city': 'City of Manila',
  'mt. province': 'Mountain Province',
  'compostela valley': 'Davao de Oro',
  'samar (western samar)': 'Samar',
  'city of isabela (not a province)': 'City of Isabela',
  'isabela city, basilan': 'City of Isabela',
}

/** A province as the app spells it, or null for none. */
export function provinceName(raw: string | null | undefined): string | null {
  const text = raw?.trim().replace(/\s+/g, ' ')
  if (!text) return null
  const folded = text.toLocaleLowerCase('en-US')
  if (Object.hasOwn(NAMES, folded)) return NAMES[folded]
  return folded
    .split(' ')
    .map((word, index) =>
      index && SMALL_WORDS.has(word)
        ? word
        : word.replace(
            /(^|[-(])(\p{L})/gu,
            (_, lead: string, letter: string) => lead + letter.toLocaleUpperCase('en-US'),
          ),
    )
    .join(' ')
}
