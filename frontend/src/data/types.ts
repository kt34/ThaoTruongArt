export interface ArtworkImage {
  src: string;
  caption: string;
}

export interface Artwork {
  slug: string;
  name: string;
  // Grid thumbnail.
  card: string;
  // Optional second thumbnail the card fades to on hover (e.g. the painting shown in a room).
  cardHover?: string;
  // Gallery on the artwork's page, first image shown first.
  images: ArtworkImage[];
  // Optional facts shown beside the gallery, e.g. medium and size.
  details?: { label: string; value: string }[];
  // Labels for this artwork when they differ from the collection's `tags`.
  tags?: string[];
  // Several panels sold together (changes the enquiry wording to "this set").
  isSet?: boolean;
}

export interface Collection {
  slug: string;
  title: string;
  intro: string;
  // Photo beside the intro on the collection page; leave out for a text-only banner.
  feature?: { src: string; alt: string };
  // Used in "7 portraits", "More pet portraits", "All pet portraits".
  noun: { singular: string; plural: string };
  // Small labels shown with an artwork's name, one per line (e.g. "Original artwork (Unframed)").
  tags?: string[];
  // "cover" fills a square tile; "contain" shows the whole painting (for unusual shapes).
  cardFit: 'cover' | 'contain';
  // Show the "Commission a pet portrait" section.
  commission: boolean;
  // On phones, show the artwork's name above the image (default: below the thumbnails).
  mobileTitleFirst?: boolean;
  // Put the name and tags above the images on every screen size, with the details beside the image.
  titleAboveImages?: boolean;
  // Show a small "Enquire about this piece" button on each artwork page (email pre-filled with its name).
  enquire?: boolean;
  artworks: Artwork[];
}
