import React from 'react';
import { Link } from 'react-router-dom';
import { useMockAccess } from '../../hooks/useMockAccess';
import { useStudyStorage } from '../../hooks/useStudyStorage';
import { homeStart } from './homeStart';

// The hero's sentence and its two links.
export default function HomeStart() {
  const access = useMockAccess();
  const { primary, secondary, description } = homeStart(useStudyStorage(), access);
  return (
    <>
      <p>{description}</p>
      <div className="home-hero-actions">
        <Link className="lm-btn lm-btn--primary" to={primary.path}>{primary.text}</Link>
        <Link className="home-hero-alternate" to={secondary.path}>
          <strong>{secondary.text}</strong>
          {access === 'guest' && <span>Free account required</span>}
        </Link>
      </div>
    </>
  );
}
