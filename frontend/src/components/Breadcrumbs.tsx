import { Box } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { To } from 'react-router-dom';
import { colors } from '../constants';

export interface Crumb {
  label: string;
  // Leave out for the current page (the last crumb).
  to?: To;
  state?: unknown;
}

// "Gallery Collections / Pet Portraits / Bơ the Pug": each earlier step is one click away.
// `onDark` is for the teal banner; otherwise it's styled for the cream pages.
const Breadcrumbs = ({ items, onDark = false }: { items: Crumb[]; onDark?: boolean }) => {
  const link = onDark ? colors.white : colors.teal;
  const current = onDark ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.55)';

  return (
    <Box component="nav" aria-label="Breadcrumb">
      <Box
        component="ol"
        sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 0.5, fontSize: '0.92rem', letterSpacing: '0.03em' }}
      >
        {items.map((item, i) => (
          <Box component="li" key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {i > 0 && (
              <Box component="span" aria-hidden sx={{ color: current }}>
                /
              </Box>
            )}
            {item.to ? (
              <Box
                component={RouterLink}
                to={item.to}
                state={item.state}
                sx={{
                  color: link,
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline', textUnderlineOffset: 4 },
                  '&:focus-visible': { outline: `2px solid ${onDark ? colors.blush : colors.teal}`, outlineOffset: 2, borderRadius: '2px' },
                }}
              >
                {item.label}
              </Box>
            ) : (
              <Box component="span" aria-current="page" sx={{ color: current }}>
                {item.label}
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Breadcrumbs;
