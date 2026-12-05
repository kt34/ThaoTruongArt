import type { Artwork, ArtworkImage, Collection } from './types';

// Abstract Fluid Art, from the "Fluid art collection" deck (Nov 2026), in the deck's order.
// Each page shows the main photo first and the room photo last. For a set, the first image is
// its panels arranged as in the deck (transparent background, .webp).
const dir = '/images/abstract-fluid-art';

interface Spec {
  slug: string;
  name: string;
  medium?: string;
  // Single paintings: "35 × 70 × 3.5 cm". Sets: the size of each panel.
  size: string;
  // Sets only: how many panels.
  panels?: number;
  details?: number; // close-up photos
  edge?: boolean; // has a photo of the canvas edge
  tags?: string[];
}

const PANEL_WORDS = ['', 'One', 'Two', 'Three', 'Four'];

const artwork = ({ slug, name, medium = 'Acrylic', size, panels, details = 0, edge = false, tags }: Spec): Artwork => {
  const isSet = !!panels;
  const images: ArtworkImage[] = [
    isSet ? { src: `${dir}/${slug}.webp`, caption: 'The full set' } : { src: `${dir}/${slug}.jpg`, caption: 'The painting' },
    ...Array.from({ length: panels ?? 0 }, (_, i) => ({ src: `${dir}/${slug}-panel-${i + 1}.jpg`, caption: `Panel ${i + 1}` })),
    ...Array.from({ length: details }, (_, i) => ({ src: `${dir}/${slug}-detail-${i + 1}.jpg`, caption: 'Close-up detail' })),
    ...(edge ? [{ src: `${dir}/${slug}-edge.jpg`, caption: 'Close-up of the canvas edge' }] : []),
    { src: `${dir}/${slug}-room.jpg`, caption: 'Shown in a room' },
  ];
  return {
    slug,
    name,
    card: isSet ? `${dir}/${slug}-card.webp` : `${dir}/${slug}-card.jpg`,
    cardHover: `${dir}/${slug}-room-card.jpg`,
    images,
    details: isSet
      ? [
          { label: 'Medium', value: medium },
          { label: 'Set', value: `${PANEL_WORDS[panels]} panels` },
          { label: 'Each panel', value: size },
        ]
      : [
          { label: 'Medium', value: medium },
          { label: 'Size', value: size },
        ],
    tags,
    isSet,
  };
};

export const abstractFluidArt: Collection = {
  slug: 'abstract-fluid-art',
  title: 'Abstract Fluid Art',
  // Placeholder until Thao sends her own wording (the deck has none).
  intro: 'Original fluid art paintings, each a one-of-a-kind flow of colour and movement poured onto canvas.',
  noun: { singular: 'artwork', plural: 'artworks' },
  tags: ['Original artwork (Unframed)', 'Exhibition collection'],
  titleAboveImages: true,
  cardFit: 'contain',
  commission: false,
  enquire: true,
  artworks: [
    artwork({ slug: 'naturals-blend', name: 'Natural’s Blend', size: '50 × 70 × 1.5 cm', details: 2, edge: true }),
    artwork({ slug: 'spring-aroma', name: 'Spring Aroma', size: '35 × 70 × 3.5 cm', details: 2, edge: true }),
    artwork({ slug: 'red-desert', name: 'Red Desert', medium: 'Acrylic, metallic paint', size: '35 × 70 × 3.5 cm', details: 3 }),
    artwork({ slug: 'aqua-swash', name: 'Aqua Swash', size: '35 × 70 × 3.5 cm', edge: true }),
    artwork({ slug: 'tidal-bloom', name: 'Tidal Bloom', size: '35 × 70 × 3.5 cm', details: 2, edge: true }),
    artwork({ slug: 'blue-lagoon', name: 'Blue Lagoon', size: '35 × 70 × 3.5 cm', details: 2 }),
    // The deck lists this one as "Original artwork" without "(Unframed)".
    artwork({ slug: 'the-harmony', name: 'The Harmony', size: '40 × 80 × 3.5 cm', details: 1, edge: true, tags: ['Original artwork', 'Exhibition collection'] }),
    artwork({ slug: 'colours-dance', name: 'Colour’s Dance', size: '30 × 60 × 1.5 cm', panels: 2, details: 2 }),
    artwork({ slug: 'jellyfish-prom', name: 'Jellyfish’s Prom', size: '25 × 25 × 3.5 cm', panels: 4, edge: true }),
    artwork({ slug: 'young-and-beauty', name: 'Young & Beauty', size: '25 × 25 × 3.5 cm', panels: 4 }),
    artwork({ slug: 'contours', name: 'Contours', size: '30 × 40 × 3.5 cm', panels: 2, details: 2, edge: true }),
  ],
};
