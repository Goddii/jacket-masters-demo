/**
 * Product rotation data. Each entry drives one "state" of the hero swap —
 * the image, price, sizes, caption and the ambient backdrop tint all update
 * together.
 *
 * `gradient` holds the four colour stops (0% / 46% / 76% / 100%) of the
 * hero's animated base gradient (135deg). It re-tints in sync with the
 * jacket cross-fade so the backdrop complements whichever jacket is showing
 * (e.g. the black jacket sits on a near-black charcoal grade, the red jacket
 * on warm rose/burgundy).
 *
 * Images are real studio product shots cut out to transparent WebP — no
 * model, no background — living in /public/jackets. Source photos live in
 * src/assets/source-jackets/ and are not shipped.
 */
export const jackets = [
  {
    id: 'onyx',
    name: 'Onyx Puffer',
    color: 'Midnight Black',
    image: '/jackets/black.webp',
    price: 'KSh 6,499',
    compareAt: 'KSh 8,999',
    sizes: ['38', '40', '42'],
    tagline: ['Stealthy warmth,', 'quiet luxury'],
    chip: 'Icon',
    gradient: ['#3a3841', '#2b2a31', '#1e1d23', '#0d0c10'],
  },
  {
    id: 'crimson',
    name: 'Crimson Puffer',
    color: 'Scarlet Red',
    image: '/jackets/red.webp',
    price: 'KSh 5,999',
    compareAt: 'KSh 8,499',
    sizes: ['36', '38', '40'],
    tagline: ['Bold heat,', 'zero chill'],
    chip: 'Limited run',
    gradient: ['#c05a63', '#9d3644', '#7c2734', '#491520'],
  },
  {
    id: 'ember',
    name: 'Ember Puffer',
    color: 'Blaze Orange',
    image: '/jackets/orange.webp',
    price: 'KSh 4,999',
    compareAt: 'KSh 6,999',
    sizes: ['36', '38', '40'],
    tagline: ['Confidence,', 'wrapped in warmth'],
    chip: 'Best seller',
    gradient: ['#ff4e00', '#ff7a00', '#ff9c22', '#e08a18'],
  },
  {
    id: 'moss',
    name: 'Moss Puffer',
    color: 'Deep Olive',
    image: '/jackets/olive.webp',
    price: 'KSh 5,499',
    compareAt: 'KSh 7,499',
    sizes: ['34', '36', '38', '40'],
    tagline: ['Bold warmth,', 'quiet confidence'],
    chip: 'New drop',
    gradient: ['#56503a', '#45402e', '#353024', '#1d1a13'],
  },
];

/** Full window per product (hold + entry transition). */
export const SEGMENT_MS = 2600;
