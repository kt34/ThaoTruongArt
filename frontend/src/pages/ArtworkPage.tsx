import { Box, Typography } from '@mui/material';
import { Navigate, useParams } from 'react-router-dom';
import ImageCarousel from '../components/ImageCarousel';
import CommissionSection from '../components/CommissionSection';
import ArtworkCard from '../components/ArtworkCard';
import Breadcrumbs from '../components/Breadcrumbs';
import EnquireButton from '../components/EnquireButton';
import { Container } from '../components/Layout';
import type { Collection } from '../data/types';
import { COLLECTIONS_BASE, PREVIEW_HOME } from '../data/collections';
import { colors, fonts } from '../constants';

const MORE_COUNT = 3;

// One artwork: gallery with the name (and any details) beside it, then more from the collection.
const ArtworkPage = ({ collection }: { collection: Collection }) => {
  const { slug } = useParams();
  const { artworks } = collection;
  const index = artworks.findIndex((a) => a.slug === slug);
  if (index === -1) return <Navigate to={`${COLLECTIONS_BASE}/${collection.slug}`} replace />;

  const artwork = artworks[index];
  // The next few artworks in order, wrapping round to the start.
  const more = Array.from({ length: MORE_COUNT }, (_, i) => artworks[(index + 1 + i) % artworks.length]);

  // Labels such as "Original artwork (Unframed)": the main words in small caps, anything in
  // brackets in its own case, one label per line.
  const tagList = artwork.tags ?? collection.tags;
  const tags = tagList && (
    <Box sx={{ fontSize: '0.78rem', letterSpacing: '0.16em', color: 'text.secondary', lineHeight: 1.7 }}>
      {tagList.map((tag) => {
        const [, main, note] = tag.match(/^(.*?)\s*(\(.*\))?$/) ?? [tag, tag, undefined];
        return (
          <Box key={tag}>
            <Box component="span" sx={{ textTransform: 'uppercase' }}>
              {main}
            </Box>
            {note && (
              <Box component="span" sx={{ letterSpacing: '0.04em' }}>
                {' '}
                {note}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );

  const name = (
    <Typography
      component="h1"
      sx={{ fontFamily: fonts.heading, fontWeight: 400, fontSize: { xs: '1.8rem', md: '2.2rem' }, lineHeight: 1.2, letterSpacing: '0.01em', color: colors.teal, m: 0 }}
    >
      {artwork.name}
    </Typography>
  );

  const details = (
    <>
      {artwork.details && (
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            columnGap: 2.5,
            rowGap: 1,
            m: 0,
            fontSize: '1rem',
            // Under the name, a rule separates them; on its own beside the image it needs none.
            ...(!collection.titleAboveImages && { mt: 2.5, pt: 2.5, borderTop: '1px solid rgba(0,0,0,0.12)' }),
          }}
        >
          {artwork.details.map((d) => (
            <Box key={d.label} sx={{ display: 'contents' }}>
              <Box component="dt" sx={{ color: 'text.secondary' }}>
                {d.label}
              </Box>
              <Box component="dd" sx={{ m: 0 }}>
                {d.value}
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {collection.enquire && (
        <Box sx={{ mt: 2.5 }}>
          <EnquireButton artworkName={artwork.name} isSet={artwork.isSet} />
        </Box>
      )}
    </>
  );

  // Either the name and labels sit above the images (with the details beside the image),
  // or everything sits beside the image.
  const header = collection.titleAboveImages ? (
    <Box>
      {name}
      {tags && <Box sx={{ mt: 1 }}>{tags}</Box>}
    </Box>
  ) : undefined;
  const sidebar = collection.titleAboveImages ? (
    <Box>{details}</Box>
  ) : (
    <Box>
      {tags && <Box sx={{ mb: 1.25 }}>{tags}</Box>}
      {name}
      {details}
    </Box>
  );

  return (
    <>
      <Box component="section" sx={{ bgcolor: colors.cream, color: colors.black, pt: { xs: 4, md: 6 }, pb: { xs: 7, md: 10 } }}>
        <Container>
          <Box sx={{ mb: { xs: 3, md: 4 } }}>
            <Breadcrumbs
              items={[
                { label: 'Gallery Collections', to: PREVIEW_HOME, state: { scrollTo: 'collections' } },
                { label: collection.title, to: `${COLLECTIONS_BASE}/${collection.slug}` },
                { label: artwork.name },
              ]}
            />
          </Box>

          {/* Keyed by artwork so the gallery starts at the first image on each page. */}
          <ImageCarousel
            key={artwork.slug}
            images={artwork.images}
            alt={`${collection.title}: ${artwork.name}`}
            header={header}
            title={sidebar}
            mobileTitleFirst={collection.mobileTitleFirst}
          />
        </Container>
      </Box>

      <Box component="section" sx={{ bgcolor: colors.cream, color: colors.black, pb: { xs: 7, md: 10 } }}>
        <Container>
          <Box sx={{ borderTop: '1px solid rgba(0,0,0,0.12)', pt: { xs: 5, md: 7 } }}>
            <Typography component="h2" sx={{ fontFamily: fonts.heading, fontWeight: 400, fontSize: { xs: '1.6rem', md: '2rem' }, color: colors.teal, textAlign: 'center', mb: { xs: 4, md: 5 } }}>
              More from {collection.title}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' },
                gap: { xs: 2, sm: 3, md: 4 },
                rowGap: { xs: 5 },
                // Two columns on phones: drop the third card rather than leave it alone on a row.
                '& > :nth-of-type(3)': { display: { xs: 'none', sm: 'flex' } },
              }}
            >
              {more.map((a) => (
                <ArtworkCard key={a.slug} artwork={a} collection={collection} />
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {collection.commission && <CommissionSection />}
    </>
  );
};

export default ArtworkPage;
