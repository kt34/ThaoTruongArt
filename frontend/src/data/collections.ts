import { petPortraits } from './petPortraits';
import { womenInAbstract } from './womenInAbstract';
import { abstractFluidArt } from './abstractFluidArt';
import { australianNativeBirds } from './australianNativeBirds';

// The site home page (its "Gallery Collections" section links to each collection).
export const HOME = '/';
export const COLLECTIONS_BASE = '/collections';

// Collections that have their own pages, at /collections/<slug>.
export const galleryCollections = [australianNativeBirds, petPortraits, womenInAbstract, abstractFluidArt];
