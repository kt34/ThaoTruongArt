import type { Artwork, Collection } from './types';

// Women in Abstract, from the "Women figures collection" deck (slides 2–9),
// with the photos and wording from Thao's feedback (Nov 2026).
const dir = '/images/women-in-abstract';

// Figures with a close-up of the canvas edge show it second, before the room photo.
const WITH_EDGE_PHOTO = [1, 6, 7];

const figure = (n: number, size: string): Artwork => ({
  slug: `women-figure-${n}`,
  name: `Woman Figure #${n}`,
  card: `${dir}/figure-${n}-card.jpg`,
  cardHover: `${dir}/figure-${n}-room-card.jpg`,
  images: [
    { src: `${dir}/figure-${n}.jpg`, caption: 'The painting' },
    ...(WITH_EDGE_PHOTO.includes(n) ? [{ src: `${dir}/figure-${n}-edge.jpg`, caption: 'Close-up of the canvas edge' }] : []),
    { src: `${dir}/figure-${n}-room.jpg`, caption: 'Shown in a room' },
  ],
  details: [
    { label: 'Medium', value: 'Acrylic' },
    { label: 'Size', value: size },
  ],
});

export const womenInAbstract: Collection = {
  slug: 'women-in-abstract',
  title: 'Women in Abstract',
  intro:
    'Bring warmth and inspiration into your space with expressive abstract portraits that celebrate the grace, strength, and beauty of women.',
  noun: { singular: 'artwork', plural: 'artworks' },
  // Each on its own line; text in brackets keeps its own case.
  tags: ['Original artwork (Unframed)', 'Exhibition collection'],
  titleAboveImages: true,
  cardFit: 'contain',
  commission: false,
  enquire: true,
  artworks: [
    figure(1, '50 × 60 × 3 cm'),
    figure(2, '50 × 60 × 3 cm'),
    figure(3, '50 × 100 × 1.5 cm'),
    figure(4, '55 × 60 × 3 cm'),
    figure(5, '60 × 60 × 3 cm'),
    figure(6, '55 × 60 × 3 cm'),
    figure(7, '60 × 76 × 3 cm'),
  ],
};
