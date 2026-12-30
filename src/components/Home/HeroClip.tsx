import React, { useEffect, useRef } from 'react';

// Free episodes with a short silent clip at public/brand/lab-run-clip-<slug>.mp4.
// Its first frame sits beside it as .webp; export that again if a clip changes.
// The repo is public, so never cut one from an Exam Pass episode.
export const heroClips = [
  'escherichia-coli', 'blood', 'staphylococcus-aureus',
  'klebsiella-pneumoniae', 'csf', 'staphylococcus-epidermidis'
];

const STILL = 5000; // how long the picture stays when a clip cannot play

// Plays from the start each time its slide is shown, then calls onEnd. The next
// clip in line is mounted early so it is loaded by the time it is needed.
export default function HeroClip({ slug, on, onEnd }: { slug: string; on: boolean; onEnd: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    const video = ref.current;
    if (!on || !video) return;
    let timer = 0;
    let done = false;
    const finish = () => { if (!done) { done = true; end.current(); } };
    const wait = () => { window.clearTimeout(timer); timer = window.setTimeout(finish, STILL); };
    // Also covers a stalled download: each sign of progress restarts the wait.
    video.addEventListener('ended', finish);
    video.addEventListener('timeupdate', wait);
    wait();
    video.currentTime = 0;
    void video.play()?.catch(() => undefined);
    return () => {
      done = true;
      window.clearTimeout(timer);
      video.removeEventListener('ended', finish);
      video.removeEventListener('timeupdate', wait);
    };
  }, [on]);

  return (
    <video
      ref={ref}
      className="home-hero-clip"
      src={`/brand/lab-run-clip-${slug}.mp4`}
      muted
      playsInline
      preload="auto"
      tabIndex={-1}
      onLoadedData={(event) => event.currentTarget.classList.add('is-ready')}
    />
  );
}
