import { MicrobeAvatar } from '../MicrobeAvatar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faChevronDown,
  faMoon,
  faRightFromBracket,
  faSun
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/AuthContext';
import { getCategoryDisplayName, slugify } from '../../data/learnCategories';
import { subjectStainClass } from '../../data/subjectStains';
import HeaderSearch from './HeaderSearch';
import MobileMenu from './MobileMenu';
import {
  getDisplayName,
  getNavSection,
  getPassLinks,
  learnGroups,
  learnOverview,
  resolveRouteAlias,
  type ToolGroup
} from './navigation';
import './Shell.css';

type SiteHeaderProps = {
  isDarkMode: boolean;
  onToggleTheme: () => void;
  toolGroups: ToolGroup[];
};

export default function SiteHeader({ isDarkMode, onToggleTheme, toolGroups }: SiteHeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState('');
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isLearnOpen, setIsLearnOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement | null>(null);
  const learnRef = useRef<HTMLDivElement | null>(null);
  const accountRef = useRef<HTMLDivElement | null>(null);
  const pathname = resolveRouteAlias(location.pathname);
  const passLinks = getPassLinks(pathname, location.search);
  const { hash } = location;
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeSheet = useCallback(() => setIsMenuOpen(false), []);

  useEffect(() => {
    setIsToolsOpen(false);
    setIsLearnOpen(false);
    setIsAccountOpen(false);
    setIsMenuOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    if (!isMenuOpen && !isLearnOpen && !isToolsOpen && !isAccountOpen) return;
    // The menu layout can change with the text size even at a fixed viewport.
    const burger = burgerRef.current;
    if (!burger || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if ((burger.offsetWidth > 0) === isMenuOpen) return;
      setIsMenuOpen(false);
      setIsLearnOpen(false);
      setIsToolsOpen(false);
      setIsAccountOpen(false);
    });
    observer.observe(burger);
    return () => observer.disconnect();
  }, [isMenuOpen, isLearnOpen, isToolsOpen, isAccountOpen]);

  useEffect(() => {
    if (!isToolsOpen && !isLearnOpen && !isAccountOpen) {
      return undefined;
    }

    const handleOutside = (event: MouseEvent | FocusEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      if (!toolsRef.current?.contains(target)) {
        setIsToolsOpen(false);
      }

      if (!learnRef.current?.contains(target)) {
        setIsLearnOpen(false);
      }

      if (!accountRef.current?.contains(target)) {
        setIsAccountOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const menu = (isLearnOpen ? learnRef : isToolsOpen ? toolsRef : accountRef).current;
      if (event.key === 'Escape') {
        event.preventDefault();
        menu?.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus({ preventScroll: true });
        setIsToolsOpen(false);
        setIsLearnOpen(false);
        setIsAccountOpen(false);
        return;
      }

      if (!menu?.contains(document.activeElement)) return;
      const items = Array.from(menu.querySelectorAll<HTMLElement>('[role=menuitem]'));
      if (!items.length) return;
      const at = items.findIndex(item => item === document.activeElement);
      let next: number;
      switch (event.key) {
        case 'ArrowDown': next = (at + 1) % items.length; break;
        case 'ArrowUp': next = at <= 0 ? items.length - 1 : at - 1; break;
        case 'Home': next = 0; break;
        case 'End': next = items.length - 1; break;
        default: return;
      }
      event.preventDefault();
      items[next].focus();
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isToolsOpen, isLearnOpen, isAccountOpen]);

  const section = getNavSection(pathname);
  const isLearnCategoryActive = (category: string) => pathname === '/learn' && hash === `#${slugify(category)}`;

  const displayName = getDisplayName(user);

  const handleSignOut = async () => {
    setIsAccountOpen(false);
    const { error } = await signOut();
    if (error) {
      setSignOutError(error.message);
      return;
    }
    navigate('/');
  };

  const closeMenus = () => {
    setIsToolsOpen(false);
    setIsLearnOpen(false);
    setIsAccountOpen(false);
  };

  return (
    <header className="lm-header">
      <div className="lm-header-inner">
        <Link to="/" className="lm-brand" aria-label="Learn Microbes home">
          <img className="lm-brand-mark lm-brand-mark--light" src="/brand/notebook-header-light.webp" alt="" />
          <img className="lm-brand-mark lm-brand-mark--dark" src="/brand/notebook-header-dark.webp" alt="" />
          <span className="lm-brand-text">
            <span className="lm-brand-name">Learn Microbes</span>
            <span className="lm-brand-tagline">Clinical microbiology review</span>
          </span>
        </Link>

        <nav className="lm-nav" aria-label="Main">
          <Link to="/" className={`lm-nav-link ${section === 'home' ? 'active' : ''}`} aria-current={section === 'home' ? 'page' : undefined}>
            Home
          </Link>

          {/* One target, like Tools. Learn has a hub page where Tools has none,
              so the hub is the first item inside the menu rather than a second
              button someone has to aim at. */}
          <div className="lm-nav-tools" ref={learnRef}>
            <button
              type="button"
              className={`lm-nav-link ${section === 'learn' ? 'active' : ''}`}
              onClick={() => {
                setIsToolsOpen(false);
                setIsAccountOpen(false);
                setIsLearnOpen((open) => !open);
              }}
              aria-expanded={isLearnOpen}
              aria-haspopup="menu"
            >
              Learn
              <FontAwesomeIcon icon={faChevronDown} className={`lm-chevron ${isLearnOpen ? 'open' : ''}`} aria-hidden="true" />
            </button>
            {isLearnOpen && (
              <div className="lm-menu lm-menu--mega" role="menu" aria-label="Learn menu">
                <Link className="lm-learn-overview" role="menuitem" to={learnOverview.path}
                  onClick={() => setIsLearnOpen(false)}>{learnOverview.label}</Link>
                {learnGroups.map((group) => (
                  <div className="lm-menu-group" key={group.label}>
                    <span className="lm-menu-label">{group.label}</span>
                    {group.categories.map((category) => {
                      const stain = subjectStainClass(category);

                      return (
                        <Link
                          key={category}
                          to={`/learn#${slugify(category)}`}
                          role="menuitem"
                          className={`${isLearnCategoryActive(category) ? 'active' : ''} ${stain}`.trim()}
                          onClick={() => setIsLearnOpen(false)}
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
          </div>

          <Link
            to="/visuals"
            className={`lm-nav-link ${section === 'atlas' ? 'active' : ''}`}
            aria-current={section === 'atlas' ? 'page' : undefined}
          >
            Atlas
          </Link>
          <div className="lm-nav-tools" ref={toolsRef}>
            <button
              type="button"
              className={`lm-nav-link ${section === 'tools' ? 'active' : ''}`}
              onClick={() => {
                setIsAccountOpen(false);
                setIsLearnOpen(false);
                setIsToolsOpen((open) => !open);
              }}
              aria-expanded={isToolsOpen}
              aria-haspopup="menu"
            >
              Tools
              <FontAwesomeIcon icon={faChevronDown} className={`lm-chevron ${isToolsOpen ? 'open' : ''}`} aria-hidden="true" />
            </button>
            {isToolsOpen && (
              <div className="lm-menu" role="menu" aria-label="Bench tools">
                {toolGroups.map((group) => (
                  <div className="lm-menu-group" key={group.label}>
                    <span className="lm-menu-label">{group.label}</span>
                    {group.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsToolsOpen(false)}
                        role="menuitem"
                        className={pathname === item.path ? 'active' : ''}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
          <Link
            to="/practice"
            className={`lm-nav-link ${section === 'review' ? 'active' : ''}`}
            aria-current={section === 'review' ? 'page' : undefined}
          >
            Review
          </Link>
          <Link
            to="/lab-run"
            className={`lm-nav-link ${section === 'lab-run' ? 'active' : ''}`}
            aria-current={section === 'lab-run' ? 'page' : undefined}
          >
            Lab Run
          </Link>
          <Link to={passLinks.plans} className={section === 'exam-pass' ? 'lm-nav-link active' : 'lm-nav-link'}
            aria-current={section === 'exam-pass' ? 'page' : undefined}>
            Exam Pass
          </Link>
        </nav>

        <div className="lm-header-actions">
          <Link className="lm-phone-pass" to={passLinks.plans} aria-current={section === 'exam-pass' ? 'page' : undefined}>Exam Pass</Link>
          <HeaderSearch />
          <button
            type="button"
            className="lm-icon-btn"
            onClick={onToggleTheme}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <FontAwesomeIcon icon={isDarkMode ? faSun : faMoon} aria-hidden="true" />
          </button>
          {user ? (
            <div className="lm-account" ref={accountRef}>
              <button
                type="button"
                className="lm-account-trigger"
                onClick={() => {
                  setIsToolsOpen(false);
                  setIsLearnOpen(false);
                  setIsAccountOpen((open) => !open);
                }}
                aria-expanded={isAccountOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
              >
                <span className="lm-avatar" aria-hidden="true"><MicrobeAvatar /></span>
                <span className="lm-account-name">{displayName}</span>
              </button>
              {isAccountOpen && (
                <div className="lm-menu lm-menu--right" role="menu" aria-label="Account menu">
                  <div className="lm-menu-account">
                    <span>Signed in</span>
                    <strong>{user.email ?? displayName}</strong>
                  </div>
                  <Link to="/account" role="menuitem">
                    <MicrobeAvatar />
                    Your bench
                  </Link>
                  <button type="button" role="menuitem" onClick={handleSignOut}>
                    <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to={passLinks.signIn} className="lm-btn lm-btn--primary lm-btn--sm lm-header-signin">
              Sign in
            </Link>
          )}
          {/* Phones only: the sections, Learn categories, bench tools and the
              theme toggle all live behind this. */}
          <button
            type="button"
            className="lm-icon-btn lm-burger"
            ref={burgerRef}
            onClick={() => {
              closeMenus();
              setIsMenuOpen((open) => !open);
            }}
            aria-expanded={isMenuOpen}
            aria-label="Open menu"
          >
            <FontAwesomeIcon icon={faBars} aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileMenu
        isOpen={isMenuOpen}
        triggerRef={burgerRef}
        onClose={closeSheet}
        isDarkMode={isDarkMode}
        onToggleTheme={onToggleTheme}
        toolGroups={toolGroups}
        user={user}
        displayName={displayName}
        onSignOut={handleSignOut}
      />
      {signOutError && <p role="alert">{signOutError}</p>}
    </header>
  );
}
