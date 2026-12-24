import React, { useEffect, useRef } from 'react';

// Episodes with a short silent clip at public/brand/lab-run-clip-<slug>.mp4.
const clips = ['escherichia-coli'];

// Plays once, under five seconds, after the page has settled, then rests on its
// last frame. Stays on the still picture when reduced motion is on.
export default function HeroClip({ slug }: { slug: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const start = window.setTimeout(() => { void ref.current?.play()?.catch(() => undefined); }, 1500);
    return () => window.clearTimeout(start);
  }, [slug]);
  if (!clips.includes(slug)) return null;
  return (
    <video
      key={slug}
      ref={ref}
      className="home-hero-clip"
      src={`/brand/lab-run-clip-${slug}.mp4`}
      muted
      playsInline
      preload="none"
      tabIndex={-1}
      onPlaying={(event) => event.currentTarget.classList.add('is-playing')}
    />
  );
}
