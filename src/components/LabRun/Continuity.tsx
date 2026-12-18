import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import Maya from './Maya';

const series = {
  itemType: 'learn', itemSlug: 'lab-run', itemPath: '/lab-run',
  itemTitle: 'Lab Run', itemSummary: 'Follow Maya through clinical microbiology cases.'
} as const;

function SavedSeries() {
  const { isBookmarked, toggleBookmark, isLoadingBookmarks, bookmarkError, loadBookmarks } = useBookmarks();
  const [busy, setBusy] = useState(false);
  const following = isBookmarked(series.itemType, series.itemSlug);
  if (bookmarkError) return <button onClick={() => void loadBookmarks()}>Couldn’t sync bookmarks. Retry</button>;
  return <button disabled={busy || isLoadingBookmarks} aria-pressed={following}
    onClick={async () => {
      setBusy(true);
      try { await toggleBookmark(series); } finally { setBusy(false); }
    }}>{isLoadingBookmarks ? 'Checking bookmarks…' : following ? 'Following · Unfollow' : 'Follow series'}</button>;
}

export function FollowSeries({path}: {path:string}) {
  const {user} = useAuth();
  return <div className="lr-follow">
    {user ? <SavedSeries key={user.id} /> :
      <Link to={buildAuthRedirectPath('/login', path)}>Sign in to follow</Link>}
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

function Teasers({items}: {items:string[][]}) {
  return <div className="lr-list">{items.map(([name, question], i) =>
    <article className="lr-preview" key={name}>
      <div aria-hidden="true"><img alt="" loading="lazy" src={'/lab-run/' + ['blood','urine','sputum'][i] + '.webp'} /></div>
      <div><h3>{items === cases ? <i>{name}</i> : name}</h3><p>{question}</p></div>
    </article>)}</div>;
}

export function ComingSoon() {
  return <div className="lr-future">
    <small>Season 1 · Coming soon</small>
    <Teasers items={upcoming} />
    <small>Season 2 · Coming soon</small>
    <h2>Clinical mysteries</h2>
    <p>Meet the organisms behind Maya’s next cases.</p>
    <Teasers items={cases} />
  </div>;
}

export function Finale({path}: {path:string}) {
  return <section className="lr-finale">
    <div className="lr-intro">
      <div><small>To be continued…</small><h2>Up next · {upcoming[0][0]}</h2>
        <p>{upcoming[0][1]}</p></div>
      <Maya />
    </div>
    <FollowSeries path={path} />
  </section>;
}
