import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay } from '@fortawesome/free-solid-svg-icons';
import { isFree, labRuns } from '../../data/labRun';
import { trackEvent } from '../../utils/analytics';
import HeroClip, { heroClips } from './HeroClip';
import './HeroShow.css';

type Slide = { image?: string; name: React.ReactNode; clip?: string; position?: string; card?: React.ReactNode };
type Tile = { label: string; about?: string; path: string; className?: string; slides: Slide[] };

const parasite = (file: string) => `/visual-atlas/photos/parasitology/${file}-cdc-dpdx.jpg`;
const fungus = (file: string) => `/visual-atlas/photos/mycology/${file}-cdc-phil.jpg`;

// Free episodes only, so everything named in the tile can be watched today.
const episodes: Slide[] = heroClips
  .flatMap((slug) => labRuns.filter((run) => run.slug === slug && isFree(run)))
  .map((run) => ({
    // The clip's own first frame, so the picture turns into the clip without a jump.
    image: `/brand/lab-run-clip-${run.slug}.webp`,
    clip: run.slug,
    name: <>{run.organism ? <i>{run.name}</i> : run.name}{run.story && `: ${run.story}`}</>
  }));

type Case = { image?: string; title: string; finding: string; question: string };

const caseCard = ({ image, title, finding, question }: Case): Slide => ({
  name: 'Clinical cases',
  card: (
    <span className={`home-hero-card home-hero-card--case${image ? '' : ' home-hero-card--text'}`}>
      {image && <img src={image} width={300} height={300} alt="" />}
      <span>
        <span>{title}</span>
        <span className="home-hero-finding">{finding}</span>
        <b>{question}</b>
      </span>
    </span>
  )
});

const quizCard = (question: string, choices: string[]): Slide => ({
  name: 'Study Quiz',
  card: (
    <span className="home-hero-card home-hero-card--quiz">
      <b>{question}</b>
      <span className="home-hero-choices">{choices.map((choice) => <span key={choice}>{choice}</span>)}</span>
    </span>
  )
});

const flashCard = (term: string): Slide => ({
  name: 'Flashcards',
  card: (
    <span className="home-hero-card home-hero-card--flash">
      <span>Key terms</span>
      <b>Define: <span>{term}</span></b>
    </span>
  )
});

// Real, free items, word for word (five cases are free without an Exam Pass). heroReview.test.ts checks them against the
// cases, question bank and glossary; they are written out here so Home does not
// load those files. Nothing in the other tiles may name an answer.
export const reviewCases: Case[] = [
  {
    image: parasite('plasmodium-falciparum-rings'),
    title: 'Fever after returning from West Africa',
    finding: 'After scanning the whole film, rings are the only stage found',
    question: 'Which species does this film support?'
  },
  {
    image: fungus('cryptococcus-india-ink-capsule'),
    title: 'Headache and fever in an immunocompromised patient',
    finding: 'CSF slightly cloudy, lymphocyte predominance',
    question: 'What should you do with this India ink finding?'
  },
  {
    title: 'Productive cough on the medical ward',
    finding: 'Gram stain, low-power fields: more than 25 squamous epithelial cells per field',
    question: 'What does this screen tell you?'
  }
];

export const reviewQuestions: [string, string[]][] = [
  ['A Gram stain shows gram-positive cocci. Which screening test most commonly separates a Staphylococcus-like branch from a Streptococcus-like branch?',
    ['Catalase test.', 'Indole test.', 'Oxidase test.', 'Acid-fast stain.']],
  ['A Clostridium-like organism shows terminal round spores that give a drumstick appearance. Which organism is the classic teaching association?',
    ['Clostridioides difficile.', 'Cutibacterium acnes.', 'Clostridium tetani.', 'Bacteroides fragilis.']],
  ['A child has a classic “slapped cheek” rash pattern in a virology review case. Which virus is the classic teaching association?',
    ['Measles virus.', 'Parvovirus B19.', 'Rubella virus.', 'Human herpesvirus 6.']]
];

export const reviewTerms = ['Acid-fast stain', 'CAMP test', 'Antibiogram'];

const review: Slide[] = reviewCases.flatMap((item, at) => [
  caseCard(item), quizCard(...reviewQuestions[at]), flashCard(reviewTerms[at])
]);

// Each tile is one part of the site. Its pictures are already public there,
// and photo credits stay on the Visual Atlas pages the tiles open.
const tiles: Tile[] = [
  { label: 'Lab Run', about: 'Short animated stories from the micro lab', path: '/lab-run', className: 'home-hero-tile--run', slides: episodes },
  { label: 'Review', path: '/practice', className: 'home-hero-tile--review', slides: review },
  // No Plasmodium or Cryptococcus below: the names would answer cases in the Review tile.
  {
    label: 'Parasites', path: '/visuals/parasitology', slides: [
      { image: parasite('ascaris-egg-fertilized'), name: <><i>Ascaris</i> egg</> },
      { image: parasite('taenia-solium-scolex'), name: <><i>T. solium</i> scolex</> },
      { image: parasite('schistosoma-mansoni-egg-lateral-spine'), name: <><i>S. mansoni</i> egg</>, position: '50% 72%' /* keeps the lateral spine in view */ },
      { image: parasite('toxoplasma-tachyzoites'), name: <i>Toxoplasma</i> },
      { image: parasite('trichuris-egg-typical'), name: <><i>Trichuris</i> egg</> },
      { image: parasite('tcruzi-trypomastigote-cshape'), name: <i>T. cruzi</i> },
      { image: parasite('dipylidium-egg-packet'), name: <><i>Dipylidium</i> eggs</> },
      { image: parasite('trichinella-encysted-larvae-he'), name: <><i>Trichinella</i> larvae</> },
      { image: parasite('enterobius-eggs-tape-prep'), name: <><i>Enterobius</i> eggs</> },
      { image: parasite('balantioides-trophozoite-cilia'), name: <i>Balantioides</i> }
    ]
  },
  {
    label: 'Fungi', path: '/visuals/mycology', slides: [
      { image: fungus('aspergillus-fumigatus-conidial-head'), name: <i>Aspergillus</i> },
      { image: fungus('geotrichum-rectangular-arthroconidia'), name: <i>Geotrichum</i> },
      { image: fungus('alternaria-muriform-conidia'), name: <i>Alternaria</i> },
      { image: fungus('candida-pseudohyphae-gram-smear'), name: <i>Candida</i> },
      { image: fungus('fusarium-sickle-macroconidia'), name: <i>Fusarium</i> },
      { image: fungus('epidermophyton-club-macroconidia'), name: <i>Epidermophyton</i> },
      { image: fungus('rhizopus-sporangiophores-sporangia'), name: <i>Rhizopus</i> },
      { image: fungus('curvularia-curved-conidia-conidiophore'), name: <i>Curvularia</i> },
      { image: fungus('histoplasma-tuberculate-macroconidia'), name: <i>Histoplasma</i> },
      { image: fungus('penicillium-penicillus-brush'), name: <i>Penicillium</i> }
    ]
  }
];

const STEP = 2500; // one picture tile changes per step
const order = [2, 3, 1]; // tile indexes; Review goes last, so it gets the longest first read

// Lab Run (index 0) moves on when its clip ends. The other tiles take turns.
// Counts up forever; the slide shown is the remainder.
const turnAt = (tile: number, step: number) =>
  Math.floor((step + order.length - 1 - order.indexOf(tile)) / order.length);

// Nothing changes while someone points at the tiles, or while they are out of view.
const resting = (node: HTMLElement | null) => {
  if (!node || document.hidden || node.matches(':hover, :focus-within')) return true;
  const box = node.getBoundingClientRect();
  return box.bottom < 0 || box.top > window.innerHeight;
};

export default function HeroShow() {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [runEnded, setRunEnded] = useState(false);
  // The first picture of each tile loads with the page; the rest follow, but
  // never when reduced motion is on.
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const start = window.setTimeout(() => setMoving(true), 1200);
    return () => window.clearTimeout(start);
  }, []);

  useEffect(() => {
    if (!moving) return;
    const timer = window.setInterval(() => {
      const node = root.current;
      if (!node || resting(node)) return;
      if (Array.from(node.querySelectorAll('img')).every((image) => image.complete)) setStep((value) => value + 1);
    }, STEP);
    return () => window.clearInterval(timer);
  }, [moving]);

  useEffect(() => {
    if (!runEnded) return;
    const next = () => {
      if (resting(root.current)) return;
      setRunEnded(false);
      setRun((value) => value + 1);
    };
    next();
    const timer = window.setInterval(next, 500);
    return () => window.clearInterval(timer);
  }, [runEnded]);

  return (
    <div className="home-hero-show">
      <div className="home-hero-tiles" ref={root}>
        {tiles.map((tile, index) => {
          const turn = index === 0 ? run : turnAt(index, step);
          const count = tile.slides.length;
          const shown = turn % count;
          // Only the slide on show, the one fading out and the one up next, so
          // nobody downloads pictures they have not reached.
          const near = (at: number) => (moving ? [turn - 1, turn, turn + 1] : [turn]).some((value) => value >= 0 && value % count === at);
          return (
            <Link
              key={tile.path}
              to={tile.path}
              className={`home-hero-tile ${tile.className ?? ''}`.trim()}
              aria-label={tile.about ? `${tile.label}. ${tile.about}` : tile.label}
              onClick={index === 0 ? () => trackEvent('home_hero_lab_run') : undefined}
            >
              <span className="home-hero-tile-art">
                {tile.slides.map((slide, at) => near(at) && (
                  <span key={at} className={at === shown ? 'home-hero-slide is-on' : 'home-hero-slide'}>
                    {slide.card ?? <img src={slide.image} width={480} height={360} alt="" style={slide.position ? { objectPosition: slide.position } : undefined} />}
                    {moving && slide.clip && <HeroClip slug={slide.clip} on={at === shown} onEnd={() => setRunEnded(true)} />}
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
