import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import { buildAuthRedirectPath } from '../../utils/authRedirect';

const series = {
  itemType: 'learn', itemSlug: 'lab-run', itemPath: '/lab-run',
  itemTitle: 'Lab Run', itemSummary: 'Follow Maya through clinical microbiology cases.'
} as const;

function SavedSeries() {
  const { isBookmarked, toggleBookmark, isLoadingBookmarks, bookmarkError, loadBookmarks } = useBookmarks();
  const [busy, setBusy] = useState(false);
  const following = isBookmarked(series.itemType, series.itemSlug);
  if (bookmarkError) return <button type="button" className="lm-btn lm-btn--secondary lm-btn--sm" onClick={() => void loadBookmarks()}>Couldn’t sync bookmarks. Retry</button>;
  return <button type="button" className="lm-btn lm-btn--secondary lm-btn--sm" disabled={busy || isLoadingBookmarks} aria-pressed={following}
    onClick={async () => {
      setBusy(true);
      try { await toggleBookmark(series); } finally { setBusy(false); }
    }}>{isLoadingBookmarks ? 'Checking bookmarks…' : following ? 'Following · Unfollow' : 'Follow series'}</button>;
}

export function FollowSeries({path}: {path:string}) {
  const {user} = useAuth();
  return <div className="lr-follow">
    {user ? <SavedSeries key={user.id} /> :
      <Link className="lm-btn lm-btn--secondary lm-btn--sm" to={buildAuthRedirectPath('/login', path)}>Sign in to follow</Link>}
    <span>Keep Lab Run in your bookmarks.</span>
  </div>;
}

// Locked previews: the art is cut from each finished video and blurred until the episode ships.
const upcoming = [
  {group: 'Specimen collection', slug: 'stool', name: 'Stool culture', question: 'What is the lab looking for in a stool sample?'},
  {group: 'Microbe workshops', slug: 'staphylococcus-aureus', name: 'Staphylococcus aureus', organism: true, question: 'A bike mechanic’s small bump turns into an abscess.'},
  {group: 'Microbe workshops', slug: 'staphylococcus-epidermidis', name: 'Staphylococcus epidermidis', organism: true, question: 'A fever, an IV line, and a skin organism in the blood.'},
  {group: 'Microbe workshops', slug: 'staphylococcus-saprophyticus', name: 'Staphylococcus saprophyticus', organism: true, question: 'Why does the source of a urine sample matter?'}
];

export function ComingSoon() {
  return <section className="lr-future" aria-labelledby="lr-future-title">
    <h2 id="lr-future-title">Coming next</h2>
    {Array.from(new Set(upcoming.map(e => e.group))).map(group => <div key={group} className="lr-future-group">
      <span className="lr-meta">{group}</span>
      <ul className="lr-grid lr-locked-list">{upcoming.filter(e => e.group === group).map(e =>
        <li key={e.slug} className="lr-card lr-card--locked">
          <span className="lr-art lr-art--locked"><img src={'/lab-run/' + e.slug + '.webp'} alt="" width="500" height="448" loading="lazy" />
            <FontAwesomeIcon className="lr-lock" icon={faLock} aria-hidden="true" /></span>
          <span className="lr-card-body">
            <span className="lr-meta">Coming soon · Exam Pass</span>
            <strong>{e.organism ? <i>{e.name}</i> : e.name}</strong>
            <span className="lr-question">{e.question}</span>
          </span>
        </li>)}</ul>
    </div>)}
  </section>;
}

export function Finale({path}: {path:string}) {
  return <div className="lr-finale">
    <span className="lm-kicker">Up next</span>
    <strong>{upcoming[0].name}</strong>
    <p>{upcoming[0].question}</p>
    <FollowSeries path={path} />
  </div>;
}
