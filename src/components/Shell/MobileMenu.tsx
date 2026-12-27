import { MicrobeAvatar } from '../MicrobeAvatar';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBook,
  faCirclePlay,
  faChevronDown,
  faGraduationCap,
  faHouse,
  faImages,
  faMagnifyingGlass,
  faMoon,
  faRightFromBracket,
  faSun,
  faTicket,
  faToolbox,
  faUser,
  faXmark
} from '@fortawesome/free-solid-svg-icons';
import { getCategoryDisplayName, slugify } from '../../data/learnCategories';
import { subjectStainClass } from '../../data/subjectStains';
import {
  getNavSection,
  getPassLinks,
  learnGroups,
  learnOverview,
  resolveRouteAlias,
  type ToolGroup
} from './navigation';
import './Shell.css';

type MobileMenuProps = {
  isOpen: boolean;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  toolGroups: ToolGroup[];
  user: { email?: string | null } | null;
  displayName: string;
  onSignOut: () => void;
};

/**
 * Phone menu. It keeps the shape the live site's menu has — Home, Learn,
 * Atlas, Tools, Review, Lab Run, Search, with Learn and Tools opening in place —
 * so someone who has been using the site does not have to relearn it. Labels
 * follow the desktop header, so a section is called the same thing on both. The
 * theme toggle and the account sit below the divider, because in the 1.0
 * header they are no longer icons of their own.
 */
export default function MobileMenu({
  isOpen,
  triggerRef,
  onClose,
  isDarkMode,
  onToggleTheme,
  toolGroups,
  user,
  displayName,
  onSignOut
}: MobileMenuProps) {
  const location = useLocation();
  const pathname = resolveRouteAlias(location.pathname);
  const passLinks = getPassLinks(pathname, location.search);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [isLearnOpen, setIsLearnOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsLearnOpen(false);
      setIsToolsOpen(false);
      return undefined;
    }

    const sheet = sheetRef.current;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    sheet?.querySelector<HTMLElement>('.lm-sheet-close')?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = sheet?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (document.activeElement === document.body || sheet?.contains(document.activeElement)) {
        trigger?.focus({ preventScroll: true });
      }
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) {
    return null;
  }

  const section = getNavSection(pathname);

  return (
    <>
      <div className="lm-sheet-scrim" onClick={onClose} aria-hidden="true" />
      <div className="lm-sheet" role="dialog" aria-modal="true" aria-label="Menu" ref={sheetRef}>
        <button type="button" className="lm-sheet-close" onClick={onClose} aria-label="Close menu">
          <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
        </button>
        <Link to="/" className={`lm-sheet-row ${section === 'home' ? 'active' : ''}`} onClick={onClose}>
          <FontAwesomeIcon icon={faHouse} aria-hidden="true" />
          Home
        </Link>

        {/* Learn and Tools both open in place, one row and one target each. */}
        <button
          type="button"
          className={`lm-sheet-row ${section === 'learn' ? 'active' : ''}`}
          onClick={() => {
            setIsToolsOpen(false);
            setIsLearnOpen((open) => !open);
          }}
          aria-expanded={isLearnOpen}
        >
          <FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" />
          Learn
          <FontAwesomeIcon icon={faChevronDown} className={`lm-chevron ${isLearnOpen ? 'open' : ''}`} aria-hidden="true" />
        </button>

        {isLearnOpen && (
          <div className="lm-sheet-sub">
            <Link className="lm-sheet-sub-link" to={learnOverview.path} onClick={onClose}>
              {learnOverview.label}
            </Link>
            {learnGroups.map((group) => (
              <div className="lm-sheet-sub-group" key={group.label}>
                <span className="lm-sheet-sub-label">{group.label}</span>
                {group.categories.map((category) => {
                  const stain = subjectStainClass(category);

                  return (
                    <Link
                      key={category}
                      to={`/learn#${slugify(category)}`}
                      className={`lm-sheet-sub-link ${stain}`.trim()}
                      onClick={onClose}
                    >
                      {stain && <i className="subject-stain-drop" aria-hidden="true" />}
                      {getCategoryDisplayName(category)}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <Link to="/visuals" className={`lm-sheet-row ${section === 'atlas' ? 'active' : ''}`} onClick={onClose}>
          <FontAwesomeIcon icon={faImages} aria-hidden="true" />
          Atlas
        </Link>

        <button
          type="button"
          className={`lm-sheet-row ${section === 'tools' ? 'active' : ''}`}
          onClick={() => {
            setIsLearnOpen(false);
            setIsToolsOpen((open) => !open);
          }}
          aria-expanded={isToolsOpen}
        >
          <FontAwesomeIcon icon={faToolbox} aria-hidden="true" />
          Tools
          <FontAwesomeIcon icon={faChevronDown} className={`lm-chevron ${isToolsOpen ? 'open' : ''}`} aria-hidden="true" />
        </button>

        {isToolsOpen && (
          <div className="lm-sheet-sub">
            {toolGroups.map((group) => (
              <div className="lm-sheet-sub-group" key={group.label}>
                <span className="lm-sheet-sub-label">{group.label}</span>
                {group.items.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`lm-sheet-sub-link ${pathname === item.path ? 'active' : ''}`}
                    onClick={onClose}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        )}

        <Link to="/practice" className={`lm-sheet-row ${section === 'review' ? 'active' : ''}`} onClick={onClose}>
          <FontAwesomeIcon icon={faBook} aria-hidden="true" />
          Review
        </Link>

        <Link to="/lab-run" className={`lm-sheet-row ${section === 'lab-run' ? 'active' : ''}`} onClick={onClose}>
          <FontAwesomeIcon icon={faCirclePlay} aria-hidden="true" />
          Lab Run
        </Link>

        <Link to={passLinks.plans} className={section === 'exam-pass' ? 'lm-sheet-row active' : 'lm-sheet-row'}
          aria-current={section === 'exam-pass' ? 'page' : undefined} onClick={onClose}>
          <FontAwesomeIcon icon={faTicket} aria-hidden="true" />
          Exam Pass
        </Link>
        <Link to="/search" className={`lm-sheet-row ${pathname === '/search' ? 'active' : ''}`} onClick={onClose}>
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
          Search
        </Link>

        <div className="lm-sheet-divider" aria-hidden="true" />

        <button type="button" className="lm-sheet-row" onClick={onToggleTheme}>
          <FontAwesomeIcon icon={isDarkMode ? faSun : faMoon} aria-hidden="true" />
          {isDarkMode ? 'Light mode' : 'Dark mode'}
        </button>

        {user ? (
          <>
            <Link to="/account" className="lm-sheet-row" onClick={onClose}>
              <MicrobeAvatar />
              Your bench
            </Link>
            <button
              type="button"
              className="lm-sheet-row"
              onClick={() => {
                onClose();
                onSignOut();
              }}
            >
              <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
              Sign out
            </button>
            <span className="lm-sheet-signed">Signed in as {user.email ?? displayName}</span>
          </>
        ) : (
          <Link to={passLinks.signIn} className="lm-sheet-row" onClick={onClose}>
            <FontAwesomeIcon icon={faUser} aria-hidden="true" />
            Sign in
          </Link>
        )}
      </div>
    </>
  );
}
