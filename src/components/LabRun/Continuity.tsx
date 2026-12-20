import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBookmarks } from '../../hooks/useBookmarks';
import { buildAuthRedirectPath } from '../../utils/authRedirect';
import { upcomingRuns } from '../../data/labRun';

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

export function Finale({path}: {path:string}) {
  const soon = upcomingRuns[0];
  if (!soon) return null;
  return <div className="lr-finale">
    <span className="lm-kicker">Up next</span>
    <strong>{soon.organism ? <i>{soon.name}</i> : soon.name}</strong>
    <p>{soon.question}</p>
    <FollowSeries path={path} />
  </div>;
}
