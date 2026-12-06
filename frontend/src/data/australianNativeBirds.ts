import type { Artwork, Collection } from './types';

// Australian Native Birds, from the "Birds collection" deck (Dec 2026), in the deck's order.
// Each page shows the painting first and the room photo last.
const dir = '/images/australian-native-birds';

interface Spec {
  slug: string;
  name: string;
  medium: string;
  size: string;
  edge?: boolean; // has a photo of the canvas edge
  tags?: string[];
}

const bird = ({ slug, name, medium, size, edge = false, tags }: Spec): Artwork => ({
  slug,
  name,
  card: `${dir}/${slug}-card.jpg`,
  cardHover: `${dir}/${slug}-room-card.jpg`,
  images: [
    { src: `${dir}/${slug}.jpg`, caption: 'The painting' },
    ...(edge ? [{ src: `${dir}/${slug}-edge.jpg`, caption: 'Close-up of the canvas edge' }] : []),
    { src: `${dir}/${slug}-room.jpg`, caption: 'Shown in a room' },
  ],
  details: [
    { label: 'Medium', value: medium },
    { label: 'Size', value: size },
  ],
  tags,
});

export const australianNativeBirds: Collection = {
  slug: 'australian-native-birds',
  title: 'Australian Native Birds',
  // Placeholder until Thao sends her own wording (the deck has none).
  intro: 'Original paintings of Australia’s native birds, each one full of character, colour and feathered detail.',
  noun: { singular: 'artwork', plural: 'artworks' },
  tags: ['Original artwork (Unframed)', 'Exhibition collection'],
  titleAboveImages: true,
  cardFit: 'contain',
  commission: false,
  enquire: true,
  artworks: [
    bird({ slug: 'bubbles-the-kookabura', name: 'Bubbles the Kookabura', medium: 'Acrylic', size: '25 × 30 × 3.5 cm', edge: true }),
    bird({ slug: 'cheeko-the-emu', name: 'Cheeko the Emu', medium: 'Acrylic', size: '25 × 30 × 3.5 cm' }),
    bird({ slug: 'ember-the-gang-gang-cockatoo', name: 'Ember the Gang-gang Cockatoo', medium: 'Acrylic', size: '25 × 30 × 3.5 cm' }),
    bird({ slug: 'george-the-rose-robin', name: 'George the Rose Robin', medium: 'Acrylic', size: '25 × 30 × 3.5 cm' }),
    bird({ slug: 'judgey-the-magpie', name: 'Judgey the Magpie', medium: 'Acrylic', size: '25 × 30 × 3.5 cm' }),
    bird({ slug: 'rosie-the-rosella', name: 'Rosie the Rosella', medium: 'Oil', size: '40 × 50 × 3.5 cm' }),
    // The deck lists this one as "Original artwork" without "(Unframed)".
    bird({
      slug: 'mary-the-red-tailed-black-cockatoo',
      name: 'Mary the Red-Tailed Black Cockatoo',
      medium: 'Oil',
      size: '40 × 60 × 3.5 cm',
      tags: ['Original artwork', 'Exhibition collection'],
    }),
    bird({ slug: 'we-are-family', name: 'We are Family', medium: 'Oil', size: '40 × 50 × 3.5 cm' }),
    bird({ slug: 'lean-on-me-babe', name: 'Lean on Me Babe', medium: 'Oil', size: '30 × 40 × 3.5 cm' }),
    bird({ slug: 'munch-time', name: 'Munch Time', medium: 'Oil', size: '75 × 75 × 3.5 cm' }),
    bird({ slug: 'pink-harmony', name: 'Pink Harmony', medium: 'Oil', size: '60 × 60 × 3.5 cm' }),
  ],
};
