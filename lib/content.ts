/** Everything the site says and sells. Edit this file to add pieces or change copy. */

export const BRAND = {
  name: 'Mellorow',
  whatsapp: '917034877958',
  instagram: 'mellorow__',
  email: 'hello@mellorow.com',
  origin: 'Handmade in India',
} as const

export type CollectionId = 'terorow' | 'elara' | 'aurorow' | 'indiore'

export interface Collection {
  id: CollectionId
  name: string
  mood: string
  description: string
  photo: string
}

export const COLLECTIONS: Collection[] = [
  { id: 'terorow', name: 'Terorow', mood: 'Earth & Clay', description: 'Grounded, sculptural pieces in warm clay tones, made to anchor a quiet corner.', photo: 'c1' },
  { id: 'elara', name: 'Elara', mood: 'Leaf & Garden', description: 'Botanical forms and soft greens, inspired by slow mornings among plants.', photo: 'c2' },
  { id: 'aurorow', name: 'Aurorow', mood: 'Sun & Glow', description: 'Golden, sunlit pieces that hold the warmth of late afternoon light.', photo: 'c3' },
  { id: 'indiore', name: 'Indioré', mood: 'Water & Calm', description: 'Deep, still blues, like quietly rowing through calm waters at dusk.', photo: 'c4' },
]

export interface Shot {
  photo: string
  alt: string
}

export interface Piece {
  id: string
  name: string
  collection: CollectionId
  /** Only pieces that can really be ordered today are `available`. Everything else is a concept. */
  available: boolean
  price?: number
  tagline: string
  description: string
  shots: Shot[]
  variants?: { name: string; swatch: string }[]
  details?: { label: string; value: string }[]
}

export const PIECES: Piece[] = [
  {
    id: 'clay-pot-candle',
    name: 'Clay Pot Candle',
    collection: 'terorow',
    available: true,
    price: 849,
    tagline: 'Soy wax poured into a hand-painted earthen pot',
    description:
      'A small earthenware pot, hand-thrown and fired the traditional way, painted by hand with simple folk dots and waves and tied at the neck with jute. It is filled with natural soy wax that melts into a warm, glowing pool, and when it spills over the rim, it only adds to the charm. Once the candle has burned down, the pot can hold a small plant, pens or keepsakes.',
    shots: [
      { photo: 'p1', alt: 'Clay Pot Candle in buff clay, tied with jute, wax running over the rim' },
      { photo: 'p2', alt: 'Close view of the wax pool, rim and jute knot' },
      { photo: 'p3', alt: 'The pot in buff, red and smoked clay' },
    ],
    variants: [
      { name: 'Buff clay', swatch: '#C49467' },
      { name: 'Red clay', swatch: '#A65A3B' },
      { name: 'Smoked clay', swatch: '#5C4B40' },
    ],
    details: [
      { label: 'Wax', value: '100% natural soy' },
      { label: 'Pot', value: 'Hand-thrown earthenware, hand-painted' },
      { label: 'Size', value: '9 × 10 cm' },
      { label: 'Burn time', value: '≈ 35 hours' },
      { label: 'Made', value: 'Hand-poured to order' },
    ],
  },
  { id: 'peony', name: 'Peony', collection: 'elara', available: false, tagline: 'A flower that opens in wax', description: 'Ruffled petals, layered one over another around a single wick, resting in a shallow bowl.', shots: [{ photo: 'k2', alt: 'Peony-shaped candle in a pale footed bowl' }] },
  { id: 'twisted-tapers', name: 'Twisted Tapers', collection: 'aurorow', available: false, tagline: 'Late sun, wound around itself', description: 'Tall, slow-turning tapers in honey and ivory. A pair for the table.', shots: [{ photo: 'k3', alt: 'Two twisted taper candles in brass holders' }] },
  { id: 'cairn', name: 'Cairn', collection: 'terorow', available: false, tagline: 'Three stones, balanced', description: 'River stones stacked in three tones of clay, made to sit as an object first and a candle second.', shots: [{ photo: 'k1', alt: 'Sculptural candle of three stacked wax stones' }] },
  { id: 'tide', name: 'Tide', collection: 'indiore', available: false, tagline: 'A pillar with a current in it', description: 'Ribs that drift like water moving around an oar, in the palest blue.', shots: [{ photo: 'k5', alt: 'Pale blue pillar candle with wave-shaped ribs' }] },
  { id: 'honey-bubble', name: 'Honey Bubble', collection: 'aurorow', available: false, tagline: 'Small rounds that hold the glow', description: 'The bubble candle in soft honey cream, poured as one piece.', shots: [{ photo: 'k4', alt: 'Cream bubble candle on a travertine block' }] },
]

export const pieceById = (id: string) => PIECES.find((p) => p.id === id)
export const collectionById = (id: CollectionId) => COLLECTIONS.find((c) => c.id === id)!
export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

export interface Moment {
  id: string
  label: string
  photo: string
  lit: boolean
  title: string
  note: string
  /** A real, orderable suggestion comes first. */
  clay: string
  collection: CollectionId
  concept?: string
  studio?: boolean
}

export const MOMENTS: Moment[] = [
  { id: 'quiet-evening', label: 'A quiet evening', photo: 'm6', lit: true, title: 'Let the room go dark around it.', note: 'Light it an hour before bed and leave the overhead lamp off. The pool of soy wax does the rest.', clay: 'Buff clay', collection: 'terorow' },
  { id: 'romance', label: 'A little romance', photo: 'c1', lit: true, title: 'Two chairs, one flame.', note: 'Red clay for warmth on the table. If you like flowers more than candles, ask us about the peony we are sketching.', clay: 'Red clay', collection: 'elara', concept: 'peony' },
  { id: 'gift', label: 'A thoughtful gift', photo: 'm5', lit: false, title: 'Something they will keep.', note: 'Once the candle has burned down, the pot holds pens, keepsakes or a small plant. It stays useful long after the wrapping is gone.', clay: 'Red clay', collection: 'terorow', studio: true },
  { id: 'fresh-beginning', label: 'A fresh beginning', photo: 'c2', lit: false, title: 'First a candle, then a plant.', note: 'For a new home, a new desk, a new year. Burn it slowly, then let something grow in the pot.', clay: 'Buff clay', collection: 'elara' },
  { id: 'peaceful-morning', label: 'A peaceful morning', photo: 'c4', lit: false, title: 'Before anyone else is awake.', note: 'Coffee, a page of writing, a small flame beside it. Indioré is the quietest of our four worlds.', clay: 'Smoked clay', collection: 'indiore', concept: 'tide' },
  { id: 'celebration', label: 'A celebration', photo: 'c3', lit: true, title: 'Gold at every table.', note: 'Birthdays, weddings, festivals. We make small batches to order, so tell us how many and when.', clay: 'Buff clay', collection: 'aurorow', concept: 'twisted-tapers', studio: true },
  { id: 'beautiful-home', label: 'A beautiful home', photo: 'p3', lit: false, title: 'Three clays, one shelf.', note: 'Buff, red and smoked sit together the way pots do in a kitchen that has been lived in.', clay: 'Smoked clay', collection: 'terorow', concept: 'cairn' },
]

export const MAKING = [
  { photo: 'm1', title: 'Melting the wax', text: 'Natural soy wax, warmed slowly until it turns clear.' },
  { photo: 'm2', title: 'Painting the pot', text: 'Each pot is thrown and fired by hand, then painted with folk dots and waves.' },
  { photo: 'm3', title: 'Pouring', text: 'A thin, steady stream. This is the part that cannot be hurried.' },
  { photo: 'm4', title: 'Tying the neck', text: 'Three turns of jute and a knot, once the wax has set around the wick.' },
  { photo: 'm5', title: 'Wrapping by hand', text: 'Packed thoughtfully, ready to be sent to your door.' },
  { photo: 'm6', title: 'Ready to glow', text: 'By now it is evening. Light it, gift it, or simply sit and look.' },
]

export const STORY = [
  'When I decided to start something of my own, I wanted to create a space that feels calm and comforting — something that reminds people to slow down and enjoy the little things.',
  'I’ve always loved finding joy in quiet moments — lighting a candle, writing down my thoughts, or simply sitting with a cup of coffee and letting the world slow down for a bit.',
  'That’s what Mellorow is about — creating little pieces that make your days feel softer, warmer, and more intentional.',
]

export const OCCASIONS = ['Wedding', 'Birthday', 'Anniversary', 'Corporate gifting', 'Festive hamper', 'Baby shower', 'Personalised candle', 'Bulk order'] as const
export const PAPERS = [
  { name: 'Candle wax', hex: '#EDE4D5' },
  { name: 'Terracotta', hex: '#A76248' },
  { name: 'Midnight olive', hex: '#4A4F3D' },
  { name: 'Dusk blue', hex: '#4B5A6B' },
  { name: 'Espresso', hex: '#4A3830' },
]
export const RIBBONS = [
  { name: 'Ivory satin', hex: '#F3EADB' },
  { name: 'Champagne satin', hex: '#D3B98F' },
  { name: 'Rust satin', hex: '#96482F' },
  { name: 'Sage satin', hex: '#8B8F70' },
  { name: 'Ink satin', hex: '#2D3A4B' },
]
