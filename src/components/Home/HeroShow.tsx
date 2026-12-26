import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay } from '@fortawesome/free-solid-svg-icons';
import { isFree, labRuns } from '../../data/labRun';
import { trackEvent } from '../../utils/analytics';
import HeroClip from './HeroClip';
import './HeroShow.css';

type Slide = { image?: string; name: React.ReactNode; clip?: string; position?: string; card?: React.ReactNode };
type Tile = { label: string; about?: string; path: string; className?: string; slides: Slide[] };

const parasite = (file: string) => `/visual-atlas/photos/parasitology/${file}-cdc-dpdx.jpg`;
const fungus = (file: string) => `/visual-atlas/photos/mycology/${file}-cdc-phil.jpg`;

// Free episodes only, so everything named in the tile can be watched today.
const episodes: Slide[] = ['escherichia-coli', 'blood', 'staphylococcus-aureus', 'klebsiella-pneumoniae']
  .flatMap((slug) => labRuns.filter((run) => run.slug === slug && isFree(run)))
  .map((run) => ({
    image: `/lab-run/thumbs/${run.slug}.webp`,
    clip: run.slug,
    name: <>{run.organism ? <i>{run.name}</i> : run.name}{run.story && `: ${run.story}`}</>
  }));

// Real, free items, word for word: case falciparum-traveler (stage 3), question
// bacteriology-131-catalase-gpc-branch and the key-terms card for the acid-fast
// stain. Written out here so Home does not load the full question bank.
const review: Slide[] = [
  {
    name: 'Clinical cases',
    card: (
      <span className="home-hero-card home-hero-card--case">
        <img src={parasite('plasmodium-falciparum-rings')} width={300} height={300} alt="" />
        <span>
          <span>Fever after returning from West Africa</span>
          <span className="home-hero-finding">After scanning the whole film, rings are the only stage found</span>
          <b>Which species does this film support?</b>
        </span>
      </span>
    )
  },
  {
    name: 'Study Quiz',
    card: (
      <span className="home-hero-card home-hero-card--quiz">
        <b>A Gram stain shows gram-positive cocci. Which screening test most commonly separates a Staphylococcus-like branch from a Streptococcus-like branch?</b>
        <span className="home-hero-choices">
          <span>Catalase test.</span><span>Indole test.</span><span>Oxidase test.</span><span>Acid-fast stain.</span>
        </span>
      </span>
    )
  },
  {
    name: 'Flashcards',
    card: (
      <span className="home-hero-card home-hero-card--flash">
        <span>Key terms</span>
        <b>Define: <span>Acid-fast stain</span></b>
      </span>
    )
  }
];

// Each tile is one part of the site. Its pictures are already public there,
// and photo credits stay on the Visual Atlas pages the tiles open.
const tiles: Tile[] = [
  { label: 'Lab Run', about: 'Short animated stories from the micro lab', path: '/lab-run', className: 'home-hero-tile--run', slides: episodes },
  { label: 'Review', path: '/practice', className: 'home-hero-tile--review', slides: review },
  // No Plasmodium here: its name would answer the case in the Review tile.
  {
    label: 'Parasites', path: '/visuals/parasitology', slides: [
      { image: parasite('ascaris-egg-fertilized'), name: <><i>Ascaris</i> egg</> },
      { image: parasite('taenia-solium-scolex'), name: <><i>T. solium</i> scolex</> },
      { image: parasite('schistosoma-mansoni-egg-lateral-spine'), name: <><i>S. mansoni</i> egg</>, position: '50% 72%' /* keeps the lateral spine in view */ },
      { image: parasite('toxoplasma-tachyzoites'), name: <i>Toxoplasma</i> }
    ]
  },
  {
    label: 'Fungi', path: '/visuals/mycology', slides: [
      { image: fungus('aspergillus-fumigatus-conidial-head'), name: <i>Aspergillus</i> },
      { image: fungus('cryptococcus-india-ink-field'), name: <i>Cryptococcus</i> },
      { image: fungus('alternaria-muriform-conidia'), name: <i>Alternaria</i> },
      { image: fungus('candida-pseudohyphae-gram-smear'), name: <i>Candida</i> }
    ]
  }
];

const STEP = 2500; // one tile changes per step
const order = [2, 0, 3, 1]; // Lab Run waits for its clip, Review gets the longest first read

// The show rests after one full round, about 30 seconds, with every picture seen.
const LAST_STEP = tiles.length * (Math.max(...tiles.map((tile) => tile.slides.length)) - 1);

const slideAt = (tile: number, step: number) =>
  Math.floor((step + tiles.length - 1 - order.indexOf(tile)) / tiles.length) % tiles[tile].slides.length;

export default function HeroShow() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  // The first picture of each tile loads with the page; the rest follow, and
  // never when reduced motion is on.
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const start = window.setTimeout(() => setMoving(true), 1200);
    return () => window.clearTimeout(start);
  }, []);

  useEffect(() => {
    if (!moving || step >= LAST_STEP) return;
    const timer = window.setInterval(() => {
      const node = root.current;
      if (!node || document.hidden || node.matches(':hover, :focus-within')) return;
      const box = node.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      if (Array.from(node.querySelectorAll('img')).every((image) => image.complete)) setStep((value) => value + 1);
    }, STEP);
    return () => window.clearInterval(timer);
  }, [moving, step]);

  return (
    <div className="home-hero-show">
      <div className="home-hero-tiles" ref={root}>
        {tiles.map((tile, index) => {
          const shown = slideAt(index, step);
          return (
            <Link
              key={tile.path}
              to={tile.path}
              className={`home-hero-tile ${tile.className ?? ''}`.trim()}
              aria-label={tile.about ? `${tile.label}. ${tile.about}` : tile.label}
              onClick={index === 0 ? () => trackEvent('home_hero_lab_run') : undefined}
            >
              <span className="home-hero-tile-art">
                {tile.slides.map((slide, at) => (at === 0 || moving) && (
                  <span key={at} className={at === shown ? 'home-hero-slide is-on' : 'home-hero-slide'}>
                    {slide.card ?? <img src={slide.image} width={480} height={360} alt="" style={slide.position ? { objectPosition: slide.position } : undefined} />}
                    {at === 0 && slide.clip && <HeroClip slug={slide.clip} />}
                  </span>
                ))}
              </span>
              <span className="home-hero-tile-copy">
                <strong>{tile.label}</strong>
                {tile.about && <span>{tile.about}</span>}
                <span className="home-hero-names">
                  {tile.slides.map((slide, at) => (
                    <span key={at} className={at === shown ? 'home-hero-name is-on' : 'home-hero-name'}>{slide.name}</span>
                  ))}
                </span>
              </span>
              {index === 0 && <span className="home-hero-tile-play" aria-hidden="true"><FontAwesomeIcon icon={faPlay} /></span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
