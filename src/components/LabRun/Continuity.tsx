import { useState } from 'react';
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

const upcoming = [
  ['Urine culture', 'Why collect the middle of the stream?'],
  ['Blood culture', 'Why draw several bottles of blood?'],
  ['Wound culture', 'What can a surface swab miss?']
];
const cases = [
  ['Staphylococcus aureus', 'A wound looks better. Why is Maya still concerned?'],
  ['Escherichia coli', 'How does a familiar gut resident become a suspect?'],
  ['Pseudomonas aeruginosa', 'What connects a swimmer’s earache to a hospital case?']
];

function Teasers({items, italic}: {items:string[][]; italic?: boolean}) {
  return <ul className="lr-upcoming">{items.map(([name, question]) =>
    <li key={name}><strong>{italic ? <i>{name}</i> : name}</strong><span>{question}</span></li>)}</ul>;
}

export function ComingSoon() {
  return <section className="lr-future" aria-labelledby="lr-future-title">
    <h2 id="lr-future-title">Coming next</h2>
    <div className="lr-future-panel lm-panel">
      <span className="lr-meta">Specimen collection</span>
      <Teasers items={upcoming} />
      <span className="lr-meta">Clinical mysteries</span>
      <Teasers items={cases} italic />
    </div>
  </section>;
}

export function Finale({path}: {path:string}) {
  return <div className="lr-finale">
    <span className="lm-kicker">Up next</span>
    <strong>{upcoming[0][0]}</strong>
    <p>{upcoming[0][1]}</p>
    <FollowSeries path={path} />
  </div>;
}
