// Bundled bird dataset.
//
// This ships with the app so it works with zero configuration and offline
// (for metadata + location filtering). Actual call recordings are fetched at
// runtime from Xeno-canto by scientific name; live nearby-species lookups use
// eBird when a token is provided. The `regions` field lets the location
// features work without any network access as a fallback.

export type Region =
  | 'na-east' // Eastern North America
  | 'na-west' // Western North America
  | 'na-wide' // Widespread across North America
  | 'eu' // Europe
  | 'uk' // British Isles
  | 'asia' // Asia
  | 'au' // Australia
  | 'sa' // South & Central America
  | 'af' // Africa
  | 'global' // Cosmopolitan / very widespread

export interface Bird {
  /** eBird species code, used as a stable id. */
  id: string
  commonName: string
  scientificName: string
  family: string
  /** One-line "how to recognize the sound" hint. */
  soundHint: string
  /** Emoji used as a lightweight avatar when no photo is available. */
  emoji: string
  /** Regions where this species is commonly found (offline fallback). */
  regions: Region[]
}

export const BIRDS: Bird[] = [
  {
    id: 'norcar',
    commonName: 'Northern Cardinal',
    scientificName: 'Cardinalis cardinalis',
    family: 'Cardinals',
    soundHint: 'Clear, bright "birdy-birdy-birdy" and sharp "cheer cheer".',
    emoji: '🔴',
    regions: ['na-east', 'na-wide'],
  },
  {
    id: 'amerob',
    commonName: 'American Robin',
    scientificName: 'Turdus migratorius',
    family: 'Thrushes',
    soundHint: 'Cheerful rolling caroling, "cheerily-cheer-up-cheerio".',
    emoji: '🟠',
    regions: ['na-wide', 'na-east', 'na-west'],
  },
  {
    id: 'blujay',
    commonName: 'Blue Jay',
    scientificName: 'Cyanocitta cristata',
    family: 'Jays & Crows',
    soundHint: 'Loud, harsh "jay! jay!" and clear whistled notes.',
    emoji: '🔵',
    regions: ['na-east', 'na-wide'],
  },
  {
    id: 'houspa',
    commonName: 'House Sparrow',
    scientificName: 'Passer domesticus',
    family: 'Old World Sparrows',
    soundHint: 'Persistent, monotonous "cheep cheep" chirping.',
    emoji: '🟤',
    regions: ['global', 'na-wide', 'eu', 'uk', 'asia'],
  },
  {
    id: 'moudov',
    commonName: 'Mourning Dove',
    scientificName: 'Zenaida macroura',
    family: 'Pigeons & Doves',
    soundHint: 'Soft, mournful "coo-OO-oo-oo-oo".',
    emoji: '🕊️',
    regions: ['na-wide'],
  },
  {
    id: 'bkcchi',
    commonName: 'Black-capped Chickadee',
    scientificName: 'Poecile atricapillus',
    family: 'Chickadees & Tits',
    soundHint: 'Namesake "chick-a-dee-dee" and a whistled "fee-bee".',
    emoji: '⚫',
    regions: ['na-east', 'na-west', 'na-wide'],
  },
  {
    id: 'amecro',
    commonName: 'American Crow',
    scientificName: 'Corvus brachyrhynchos',
    family: 'Jays & Crows',
    soundHint: 'Familiar harsh "caw caw caw".',
    emoji: '⬛',
    regions: ['na-wide'],
  },
  {
    id: 'rewbla',
    commonName: 'Red-winged Blackbird',
    scientificName: 'Agelaius phoeniceus',
    family: 'Blackbirds',
    soundHint: 'Gurgling "conk-la-ree!" from marsh reeds.',
    emoji: '🟥',
    regions: ['na-wide'],
  },
  {
    id: 'norfli',
    commonName: 'Northern Flicker',
    scientificName: 'Colaptes auratus',
    family: 'Woodpeckers',
    soundHint: 'Loud rolling "wik-wik-wik" and a single "kleer".',
    emoji: '🟨',
    regions: ['na-wide'],
  },
  {
    id: 'houfin',
    commonName: 'House Finch',
    scientificName: 'Haemorhous mexicanus',
    family: 'Finches',
    soundHint: 'Long, warbled jumble ending in a slurred "veeer".',
    emoji: '🌸',
    regions: ['na-wide', 'na-west'],
  },
  {
    id: 'sonspa',
    commonName: 'Song Sparrow',
    scientificName: 'Melospiza melodia',
    family: 'New World Sparrows',
    soundHint: 'Three sweet notes then a trill, "maids-maids-maids put-on-the-kettle".',
    emoji: '🎵',
    regions: ['na-wide'],
  },
  {
    id: 'eursta',
    commonName: 'European Starling',
    scientificName: 'Sturnus vulgaris',
    family: 'Starlings',
    soundHint: 'Whistles, clicks and mimicry — a chattering medley.',
    emoji: '✨',
    regions: ['global', 'eu', 'uk', 'na-wide'],
  },
  {
    id: 'eurbla',
    commonName: 'Common Blackbird',
    scientificName: 'Turdus merula',
    family: 'Thrushes',
    soundHint: 'Rich, mellow fluting song from rooftops at dusk.',
    emoji: '🖤',
    regions: ['eu', 'uk', 'asia'],
  },
  {
    id: 'eurrob1',
    commonName: 'European Robin',
    scientificName: 'Erithacus rubecula',
    family: 'Chats',
    soundHint: 'High, wistful warble; sings even in winter.',
    emoji: '❤️',
    regions: ['eu', 'uk'],
  },
  {
    id: 'gretit1',
    commonName: 'Great Tit',
    scientificName: 'Parus major',
    family: 'Chickadees & Tits',
    soundHint: 'Ringing two-note "teacher-teacher".',
    emoji: '💛',
    regions: ['eu', 'uk', 'asia'],
  },
  {
    id: 'comcha',
    commonName: 'Common Chaffinch',
    scientificName: 'Fringilla coelebs',
    family: 'Finches',
    soundHint: 'Accelerating song with a flourish, "chip-chip-cherry-erry-chippy-OO-EE-oo".',
    emoji: '🌰',
    regions: ['eu', 'uk'],
  },
  {
    id: 'eurwig',
    commonName: 'Eurasian Wren',
    scientificName: 'Troglodytes troglodytes',
    family: 'Wrens',
    soundHint: 'Astonishingly loud, fast trilling from a tiny bird.',
    emoji: '🤎',
    regions: ['eu', 'uk', 'asia'],
  },
  {
    id: 'comnig',
    commonName: 'Common Nightingale',
    scientificName: 'Luscinia megarhynchos',
    family: 'Chats',
    soundHint: 'Famously rich, varied song including night singing.',
    emoji: '🌙',
    regions: ['eu', 'asia', 'af'],
  },
  {
    id: 'rainbow-lorikeet',
    commonName: 'Rainbow Lorikeet',
    scientificName: 'Trichoglossus moluccanus',
    family: 'Parrots',
    soundHint: 'Screeching, chattering shrieks in flight.',
    emoji: '🌈',
    regions: ['au'],
  },
  {
    id: 'laukoo1',
    commonName: 'Laughing Kookaburra',
    scientificName: 'Dacelo novaeguineae',
    family: 'Kingfishers',
    soundHint: 'Maniacal laughing chorus, "koo-koo-koo-ka-ka-ka".',
    emoji: '😆',
    regions: ['au'],
  },
  {
    id: 'superb-fairywren',
    commonName: 'Superb Fairywren',
    scientificName: 'Malurus cyaneus',
    family: 'Fairywrens',
    soundHint: 'High, rapid reeling trill.',
    emoji: '💙',
    regions: ['au'],
  },
  {
    id: 'grtgra',
    commonName: 'Great-tailed Grackle',
    scientificName: 'Quiscalus mexicanus',
    family: 'Blackbirds',
    soundHint: 'Wild machinery of whistles, rattles and shrieks.',
    emoji: '🎺',
    regions: ['na-west', 'sa'],
  },
  {
    id: 'saffin',
    commonName: 'Saffron Finch',
    scientificName: 'Sicalis flaveola',
    family: 'Tanagers',
    soundHint: 'Bright, busy canary-like warbling.',
    emoji: '🟡',
    regions: ['sa'],
  },
  {
    id: 'kalphe1',
    commonName: 'Common Bulbul',
    scientificName: 'Pycnonotus barbatus',
    family: 'Bulbuls',
    soundHint: 'Liquid, chattering "quick-doctor-quick".',
    emoji: '🎶',
    regions: ['af'],
  },
]

export const REGION_LABELS: Record<Region, string> = {
  'na-east': 'Eastern North America',
  'na-west': 'Western North America',
  'na-wide': 'North America',
  eu: 'Europe',
  uk: 'British Isles',
  asia: 'Asia',
  au: 'Australia',
  sa: 'South & Central America',
  af: 'Africa',
  global: 'Worldwide',
}

/** Very rough lat/lng → region mapping for the offline fallback. */
export function regionForCoords(lat: number, lng: number): Region[] {
  const out: Region[] = ['global']
  // North America
  if (lat > 15 && lat < 72 && lng > -170 && lng < -52) {
    out.push('na-wide')
    out.push(lng < -100 ? 'na-west' : 'na-east')
  }
  // Central & South America
  if (lat >= -56 && lat <= 15 && lng > -120 && lng < -34) out.push('sa')
  // Europe / British Isles
  if (lat > 36 && lat < 71 && lng > -11 && lng < 40) {
    out.push('eu')
    if (lat > 49 && lat < 61 && lng > -11 && lng < 2) out.push('uk')
  }
  // Africa
  if (lat > -35 && lat < 37 && lng > -18 && lng < 52) out.push('af')
  // Asia
  if (lat > 5 && lat < 75 && lng > 40 && lng < 150) out.push('asia')
  // Australia
  if (lat > -44 && lat < -10 && lng > 112 && lng < 154) out.push('au')
  return out
}

export function birdsForRegions(regions: Region[]): Bird[] {
  const set = new Set(regions)
  return BIRDS.filter((b) => b.regions.some((r) => set.has(r)))
}
