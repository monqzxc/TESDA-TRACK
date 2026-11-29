import file from '../training/data/places.json'
import { distanceKm, type Point } from '../training/centers.ts'

// The PSGC region of every province in the place list (data/places.json). A point's region is its nearest town's
// province's region: a region's center is a poor guide near a border (Carranglan, Nueva Ecija is nearer Baguio than
// San Fernando, Pampanga, yet it is Region III).
const PROVINCE_REGION: Record<string, string> = {
  'Ilocos Norte': 'I', 'Ilocos Sur': 'I', 'La Union': 'I', Pangasinan: 'I',
  Batanes: 'II', Cagayan: 'II', Isabela: 'II', 'Nueva Vizcaya': 'II', Quirino: 'II',
  Aurora: 'III', Bataan: 'III', Bulacan: 'III', 'Nueva Ecija': 'III', Pampanga: 'III', Tarlac: 'III', Zambales: 'III',
  Batangas: 'IV-A', Cavite: 'IV-A', Laguna: 'IV-A', Quezon: 'IV-A', Rizal: 'IV-A',
  Marinduque: 'MIMAROPA', 'Occidental Mindoro': 'MIMAROPA', 'Oriental Mindoro': 'MIMAROPA', Palawan: 'MIMAROPA',
  Romblon: 'MIMAROPA',
  Albay: 'V', 'Camarines Norte': 'V', 'Camarines Sur': 'V', Catanduanes: 'V', Masbate: 'V', Sorsogon: 'V',
  Aklan: 'VI', Antique: 'VI', Capiz: 'VI', Guimaras: 'VI', Iloilo: 'VI',
  'Negros Occidental': 'NIR', 'Negros Oriental': 'NIR', Siquijor: 'NIR',
  Bohol: 'VII', Cebu: 'VII',
  Biliran: 'VIII', 'Eastern Samar': 'VIII', Leyte: 'VIII', 'Northern Samar': 'VIII', Samar: 'VIII',
  'Southern Leyte': 'VIII',
  'Zamboanga del Norte': 'IX', 'Zamboanga del Sur': 'IX', 'Zamboanga Sibugay': 'IX',
  Bukidnon: 'X', Camiguin: 'X', 'Lanao del Norte': 'X', 'Misamis Occidental': 'X', 'Misamis Oriental': 'X',
  'Davao de Oro': 'XI', 'Davao del Norte': 'XI', 'Davao del Sur': 'XI', 'Davao Occidental': 'XI',
  'Davao Oriental': 'XI',
  Cotabato: 'XII', Sarangani: 'XII', 'South Cotabato': 'XII', 'Sultan Kudarat': 'XII',
  'Agusan del Norte': 'XIII', 'Agusan del Sur': 'XIII', 'Dinagat Islands': 'XIII', 'Surigao del Norte': 'XIII',
  'Surigao del Sur': 'XIII',
  Basilan: 'BARMM', 'Lanao del Sur': 'BARMM', Maguindanao: 'BARMM', Sulu: 'BARMM', 'Tawi-Tawi': 'BARMM',
  Abra: 'CAR', Apayao: 'CAR', Benguet: 'CAR', Ifugao: 'CAR', Kalinga: 'CAR', 'Mountain Province': 'CAR',
}

// Towns outside any province: Metro Manila's, and two independent cities.
const CITY_REGION: Record<string, string> = { 'Isabela City': 'IX', 'Cotabato City': 'BARMM' }

/** Beyond this from every town (out at sea), the province is no guide. */
const MAX_TOWN_KM = 30

interface PlacesFile {
  towns: [string, string | null, number, number, number][]
}

const towns = (file as unknown as PlacesFile).towns.map(([name, province, latitude, longitude]) => ({
  region: province ? PROVINCE_REGION[province] : (CITY_REGION[name] ?? 'NCR'),
  latitude,
  longitude,
}))

/** The region code of the province the point lies in (by its nearest town), or null when no town is near. */
export function placeRegion(point: Point): string | null {
  let best: (typeof towns)[number] | null = null
  let bestKm = Infinity
  for (const town of towns) {
    const km = distanceKm(point, town)
    if (km < bestKm) {
      best = town
      bestKm = km
    }
  }
  return best && bestKm <= MAX_TOWN_KM ? (best.region ?? null) : null
}
