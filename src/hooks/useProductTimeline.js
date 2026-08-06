import { useCallback, useEffect, useRef, useState } from 'react';
import { SEGMENT_MS } from '../data/jackets';

/**
 * Drives the product-swap timeline like a looping video:
 * every `SEGMENT_MS` ms the displayed product index advances; the "settled"
 * value lags a beat behind so side content cross-fades just after the jacket
 * lands. Manual prev/next jump the timeline.
 */
export function useProductTimeline(count) {
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(0);
  const [aboutToSwap, setAboutToSwap] = useState(false);
  const [playing, setPlaying] = useState(true);

  const cycle = count * SEGMENT_MS;
  const elapsedRef = useRef(0);
  const lastTsRef = useRef(performance.now());
  const indexRef = useRef(0);
  const aboutRef = useRef(false);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  // Pause the loop whenever the tab is hidden; resume on return. `dt` is
  // clamped so a long hidden-tab gap can never jump the timeline forward.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        if (playingRef.current) {
          playingRef.current = false;
          setPlaying(false);
        }
      } else {
        playingRef.current = true;
        setPlaying(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // requestAnimationFrame driver — cheap, keeps the swap loop in sync with real time.
  useEffect(() => {
    let raf;
    const tick = (now) => {
      const dt = Math.min(now - lastTsRef.current, 100);
      lastTsRef.current = now;
      if (playingRef.current) {
        elapsedRef.current = (elapsedRef.current + dt) % cycle;
      }

      const e = elapsedRef.current;

      const nextIndex = Math.floor(e / SEGMENT_MS) % count;
      if (nextIndex !== indexRef.current) {
        indexRef.current = nextIndex;
        setIndex(nextIndex);
      }

      const posInSeg = e % SEGMENT_MS;
      const nextAbout = count > 1 && posInSeg > SEGMENT_MS * 0.75 && posInSeg < SEGMENT_MS - 60;
      if (nextAbout !== aboutRef.current) {
        aboutRef.current = nextAbout;
        setAboutToSwap(nextAbout);
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cycle, count]);

  // Side content follows the jacket with a short stagger after it lands
  // (deliberately longer than the jacket cross-fade so price/sizes/tagline
  // update once the incoming jacket has settled).
  useEffect(() => {
    const t = setTimeout(() => setSettled(index), 800);
    return () => clearTimeout(t);
  }, [index]);

  const jumpTo = useCallback(
    (target) => {
      const t = ((target % count) + count) % count;
      elapsedRef.current = t * SEGMENT_MS + 60;
    },
    [count],
  );

  const goNext = useCallback(() => {
    const cur = Math.floor(elapsedRef.current / SEGMENT_MS) % count;
    jumpTo(cur + 1);
  }, [jumpTo, count]);

  const goPrev = useCallback(() => {
    const cur = Math.floor(elapsedRef.current / SEGMENT_MS) % count;
    jumpTo(cur - 1);
  }, [jumpTo, count]);

  return {
    index,
    settled,
    aboutToSwap,
    playing,
    goNext,
    goPrev,
  };
}
