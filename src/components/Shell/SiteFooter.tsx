import React from 'react';
import { Link } from 'react-router-dom';
import { SUPPORT_EMAIL } from '../../config/contact';
import './Shell.css';

const socialLinks = [
  {
    label: 'Learn Microbes on Instagram',
    href: 'https://www.instagram.com/learn.microbes/',
    icon: (<>
      <g stroke="currentColor" fill="none" strokeWidth="2.25"><rect x="2.4" y="2.4" width="19.2" height="19.2" rx="5.4"/><circle cx="12" cy="12" r="4.7"/></g>
      <circle cx="17.8" cy="6.2" r="1.35"/>
    </>)
  },
  {
    label: 'Learn Microbes on Facebook',
    href: 'https://www.facebook.com/profile.php?id=61575016503288',
    icon: <path d="M14 23V13.5h3.3l.6-4H14V7c0-1.3.5-2 2.1-2H18V1.5C17.3 1.3 16 1 14.5 1 11.1 1 9 3 9 6.7v2.8H6v4h3V23z"/>
  },
  {
    label: 'Learn Microbes on TikTok',
    href: 'https://www.tiktok.com/@learn.microbes',
    icon: <path d="M13 1h4a5.7 5.7 0 0 0 5.5 5.6v4a9.7 9.7 0 0 1-5.5-1.8v7a7.2 7.2 0 1 1-6.1-7.1v4.2a3.2 3.2 0 1 0 2.1 3z"/>
  },
  {
    label: 'Learn Microbes on X',
    href: 'https://x.com/learn_microbes',
    icon: <path fillRule="evenodd" d="M1.2 2h6.7l5.6 7.6L20 2h2.3l-7.8 9L23 22h-6.7l-6-7.9L3.5 22H1l8.3-9.3zM4.6 3.6l12.6 16.8h2.5L7.1 3.6z"/>
  }
];

const pageLinks = [
  { label: process.env.REACT_APP_CASE_PASS_ENABLED === 'true' ? 'Exam Pass' : "What's next", path: '/pro' },
  { label: 'About', path: '/about' },
  { label: 'Mission', path: '/mission' },
  { label: 'FAQ', path: '/faq' },
  { label: 'Disclaimer', path: '/disclaimer' },
  { label: 'Terms', path: '/terms' },
  { label: 'Privacy & cookies', path: '/privacy' },
  { label: 'Refunds', path: '/refund-policy' }
];

export default function SiteFooter() {
  return (
    <footer className="lm-footer">
      <div className="lm-footer-inner">
        <div className="lm-footer-connect">
          <span className="lm-footer-label">Connect with us</span>
          <span className="lm-footer-divider" aria-hidden="true" />
          <div className="lm-footer-social">
            {socialLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-label={link.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">{link.icon}</svg>
              </a>
            ))}
          </div>
          {/* The envelope carries the address as text on wider screens, so
              nobody has to click to find out where their mail would go. Phones
              keep the icon alone. */}
          <a
            className="lm-footer-email"
            href={`mailto:${SUPPORT_EMAIL}?subject=Question%20About%20LearnMicrobes`}
            aria-label={`Email Learn Microbes at ${SUPPORT_EMAIL}`}
            title={SUPPORT_EMAIL}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M1 6q0-2 2-2h18q2 0 2 2l-11 8zM1 8.6l11 8 11-8V18q0 2-2 2H3q-2 0-2-2z"/>
            </svg>
            <span className="lm-footer-email-text">{SUPPORT_EMAIL}</span>
          </a>
        </div>

        <nav className="lm-footer-links" aria-label="Footer links">
          <span className="lm-footer-copy">&copy; 2026 LearnMicrobes.com</span>
          {pageLinks.map((link) => (
            <Link key={link.path} to={link.path}>{link.label}</Link>
          ))}
        </nav>

        <p className="lm-footer-note">
          &copy; 2026 LearnMicrobes.com
        </p>
      </div>
    </footer>
  );
}
