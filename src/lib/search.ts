import type { Bird } from '../data/birds'

/** Lightweight scoring search over common name, scientific name and family. */
export function searchBirds(birds: Bird[], query: string): Bird[] {
  const q = query.trim().toLowerCase()
  if (!q) return birds

  const scored = birds
    .map((bird) => ({ bird, score: scoreBird(bird, q) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.bird.commonName.localeCompare(b.bird.commonName))

  return scored.map((r) => r.bird)
}

function scoreBird(bird: Bird, q: string): number {
  const common = bird.commonName.toLowerCase()
  const sci = bird.scientificName.toLowerCase()
  const fam = bird.family.toLowerCase()

  if (common === q) return 100
  if (common.startsWith(q)) return 80
  if (common.includes(q)) return 60
  if (wordStartsWith(common, q)) return 55
  if (sci.startsWith(q)) return 45
  if (sci.includes(q)) return 35
  if (fam.includes(q)) return 25
  return 0
}

function wordStartsWith(text: string, q: string): boolean {
  return text.split(/\s+/).some((w) => w.startsWith(q))
}
