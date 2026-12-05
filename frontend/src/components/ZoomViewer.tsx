import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import type { ArtworkImage } from '../data/types';
import { colors } from '../constants';

// Fullscreen photo viewer with pinch-to-zoom.
// - Pinch (or Ctrl/trackpad scroll) zooms up to MAX_SCALE around the fingers / cursor.
// - Double-tap (or double-click) zooms in on that spot, and back out.
// - While zoomed, dragging pans; when not zoomed, swiping left/right changes photo.
// Handled with pointer events and `touch-action: none`, so the browser's own page zoom
// and scrolling don't fight the gestures.

const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const SWIPE_DISTANCE = 60;
const DOUBLE_TAP_MS = 300;

interface Point {
  x: number;
  y: number;
}
interface View {
  scale: number;
  x: number;
  y: number;
}

const RESET: View = { scale: 1, x: 0, y: 0 };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

interface ZoomViewerProps {
  images: ArtworkImage[];
  alt: string;
  index: number;
  go: (step: number) => void;
}

const arrowSx = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  zIndex: 2,
  width: { xs: 34, md: 40 },
  height: { xs: 34, md: 40 },
  bgcolor: 'rgba(255,255,255,0.92)',
  color: colors.navy,
  boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
  '& svg': { fontSize: { xs: 20, md: 22 } },
  '&:hover': { bgcolor: colors.white },
} as const;

const ZoomViewer = ({ images, alt, index, go }: ZoomViewerProps) => {
  const image = images[index];
  const multiple = images.length > 1;

  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  // Height / width of each photo, to know how big it is on screen.
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [view, setView] = useState<View>(RESET);
  const [gesturing, setGesturing] = useState(false);

  // Live gesture state (refs, so pointer moves don't wait for a re-render).
  const pointers = useRef(new Map<number, Point>());
  const start = useRef<{ view: View; point: Point; dist: number; time: number; moved: boolean } | null>(null);
  const lastTap = useRef<{ time: number; point: Point } | null>(null);
  const viewRef = useRef(view);
  viewRef.current = view;

  // Start each photo un-zoomed.
  useEffect(() => setView(RESET), [image.src]);

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setArea({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The photo's size on screen when not zoomed (it's fitted inside the area).
  const ratio = ratios[image.src];
  const fitted = useMemo(
    () => (ratio && area.w ? (area.h / area.w > ratio ? { w: area.w, h: area.w * ratio } : { w: area.h / ratio, h: area.h }) : null),
    [ratio, area.w, area.h],
  );

  // Keep the zoomed photo covering the area instead of sliding off into empty space.
  const clamp = useCallback(
    (v: View): View => {
      const scale = Math.min(MAX_SCALE, Math.max(1, v.scale));
      if (scale === 1 || !fitted) return { scale, x: scale === 1 ? 0 : v.x, y: scale === 1 ? 0 : v.y };
      const maxX = Math.max(0, (fitted.w * scale - area.w) / 2);
      const maxY = Math.max(0, (fitted.h * scale - area.h) / 2);
      return { scale, x: Math.min(maxX, Math.max(-maxX, v.x)), y: Math.min(maxY, Math.max(-maxY, v.y)) };
    },
    [fitted, area.w, area.h],
  );

  // A point relative to the centre of the area (zooming happens around the centre).
  const fromCentre = (p: Point): Point => {
    const box = areaRef.current?.getBoundingClientRect();
    return box ? { x: p.x - box.left - box.width / 2, y: p.y - box.top - box.height / 2 } : p;
  };

  // Zoom to `scale` keeping the screen point `focus` (relative to centre) under the same spot of the photo.
  const zoomAround = (from: View, scale: number, focus: Point): View => {
    const k = Math.min(MAX_SCALE, Math.max(1, scale)) / from.scale;
    return clamp({ scale: from.scale * k, x: focus.x - (focus.x - from.x) * k, y: focus.y - (focus.y - from.y) * k });
  };

  const beginGesture = () => {
    const pts = [...pointers.current.values()];
    const point = pts.length === 2 ? midpoint(pts[0], pts[1]) : pts[0];
    start.current = { view: viewRef.current, point, dist: pts.length === 2 ? distance(pts[0], pts[1]) : 0, time: Date.now(), moved: false };
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setGesturing(true);
    beginGesture();
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !start.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const s = start.current;

    if (pts.length >= 2) {
      // Pinch: zoom by the change in finger distance, around the fingers, and follow them as they move.
      s.moved = true;
      const mid = midpoint(pts[0], pts[1]);
      const zoomed = zoomAround(s.view, s.view.scale * (distance(pts[0], pts[1]) / s.dist), fromCentre(s.point));
      setView(clamp({ ...zoomed, x: zoomed.x + mid.x - s.point.x, y: zoomed.y + mid.y - s.point.y }));
      return;
    }

    const dx = pts[0].x - s.point.x;
    const dy = pts[0].y - s.point.y;
    if (Math.hypot(dx, dy) > 8) s.moved = true;
    if (s.view.scale > 1) {
      setView(clamp({ ...s.view, x: s.view.x + dx, y: s.view.y + dy }));
    } else if (multiple) {
      // Not zoomed: the photo follows the finger sideways a little, as a swipe hint.
      setView({ scale: 1, x: dx * 0.6, y: 0 });
    }
  };

  const onPointerUp = (e: ReactPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const s = start.current;
    const last = pointers.current.get(e.pointerId)!;
    pointers.current.delete(e.pointerId);

    // Still a finger down after a pinch: carry on panning from where it is.
    if (pointers.current.size > 0) {
      beginGesture();
      return;
    }
    setGesturing(false);
    if (!s) return;

    const dx = last.x - s.point.x;
    const dy = last.y - s.point.y;

    if (!s.moved && Date.now() - s.time < 300) {
      // A tap: two in quick succession toggles zoom on that spot.
      const prev = lastTap.current;
      if (prev && Date.now() - prev.time < DOUBLE_TAP_MS && distance(prev.point, last) < 30) {
        lastTap.current = null;
        setView(viewRef.current.scale > 1 ? RESET : zoomAround(RESET, DOUBLE_TAP_SCALE, fromCentre(last)));
      } else {
        lastTap.current = { time: Date.now(), point: last };
      }
      return;
    }

    if (s.view.scale === 1 && viewRef.current.scale === 1) {
      // A sideways swipe changes photo; anything else springs back.
      if (multiple && Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      setView(RESET);
    }
  };

  // Trackpad pinch and Ctrl + scroll arrive as wheel events (needs a non-passive listener to stop page zoom).
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && viewRef.current.scale === 1) return;
      e.preventDefault();
      const box = el.getBoundingClientRect();
      const focus = { x: e.clientX - box.left - box.width / 2, y: e.clientY - box.top - box.height / 2 };
      if (e.ctrlKey) setView((v) => zoomAround(v, v.scale * Math.exp(-e.deltaY * 0.01), focus));
      else setView((v) => clamp({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  const zoomed = view.scale > 1;

  return (
    <Box sx={{ position: 'relative', height: 'calc(100dvh - 150px)', minHeight: 240 }}>
      <Box
        ref={areaRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        sx={{ position: 'absolute', inset: 0, overflow: 'hidden', touchAction: 'none', cursor: zoomed ? (gesturing ? 'grabbing' : 'grab') : 'zoom-in', userSelect: 'none' }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={image.src}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <img
              src={image.src}
              alt={`${alt}: ${image.caption.toLowerCase()} (${index + 1} of ${images.length})`}
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth) setRatios((r) => ({ ...r, [image.src]: img.naturalHeight / img.naturalWidth }));
              }}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
                transformOrigin: 'center',
                transition: gesturing ? 'none' : 'transform 0.25s ease',
                willChange: 'transform',
              }}
            />
          </motion.div>
        </AnimatePresence>
      </Box>

      {multiple && !zoomed && (
        <>
          <IconButton aria-label="Previous image" onClick={() => go(-1)} sx={{ ...arrowSx, left: { xs: 6, md: 14 } }}>
            <ChevronLeft />
          </IconButton>
          <IconButton aria-label="Next image" onClick={() => go(1)} sx={{ ...arrowSx, right: { xs: 6, md: 14 } }}>
            <ChevronRight />
          </IconButton>
        </>
      )}

      {/* Just under the photo (not the bottom of the screen), so it reads as the photo's caption. */}
      <Typography
        aria-live="polite"
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: fitted ? `calc(50% + ${fitted.h / 2}px + 12px)` : 'calc(100% + 12px)',
          textAlign: 'center',
          fontSize: '0.95rem',
          letterSpacing: '0.04em',
          opacity: zoomed ? 0 : 0.85,
          transition: 'opacity 0.2s ease',
          pointerEvents: 'none',
        }}
      >
        {multiple && `Image ${index + 1}/${images.length}`}
        <Box component="span" sx={{ display: { xs: 'inline', md: 'none' }, opacity: 0.7 }}>
          {multiple ? ' · ' : ''}Pinch or double-tap to zoom
        </Box>
      </Typography>
    </Box>
  );
};

export default ZoomViewer;
