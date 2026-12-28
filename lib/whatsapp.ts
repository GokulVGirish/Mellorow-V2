import { BRAND } from './content'

const link = (text: string) => `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`

export const waGeneral = () => link('Hi Mellorow! I would love to know more about your pieces.')
export const waCustom = () => link('Hi Mellorow! I would like to place a custom order.')
export const waPiece = (name: string, variant?: string) =>
  link(`Hi Mellorow! I'm interested in the ${name}${variant ? ` (${variant})` : ''}. Could you share more details?`)
export const waConcept = (name: string) =>
  link(`Hi Mellorow! I saw the ${name} idea on your website. Is it something you could make for me?`)

export interface GiftOrder {
  occasion: string
  clay: string
  quantity: number
  paper: string
  ribbon: string
  message: string
  from: string
}

export const giftText = (o: GiftOrder) =>
  [
    'Hi Mellorow! I would like to place a custom gift order.',
    '',
    `Occasion: ${o.occasion}`,
    `Piece: Clay Pot Candle (${o.clay})`,
    `Quantity: ${o.quantity}`,
    `Box paper: ${o.paper}`,
    `Ribbon: ${o.ribbon}`,
    o.message.trim() ? `Card message: “${o.message.trim()}”` : 'Card message: leave blank',
    o.from.trim() ? `Signed: ${o.from.trim()}` : '',
    '',
    'Could you confirm what is possible, the price and the timing?',
  ]
    .filter((l, i, a) => l !== '' || a[i - 1] !== '')
    .join('\n')

export const waGift = (o: GiftOrder) => link(giftText(o))
