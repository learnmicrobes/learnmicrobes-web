import React from 'react';
import FeedbackButton from '../Privacy/FeedbackButton';
import './AlphaValidationCTA.css';

type AlphaValidationCTAProps = {
  location: string;
  title?: string;
  body?: string;
};

const AlphaValidationCTA: React.FC<AlphaValidationCTAProps> = ({
  title = 'Help shape Learn Microbes',
  body = 'Tell us what helped, what still feels unclear, and what we should build next. Your notes go into the next round of bench cards and study tools.'
}) => {
  return (
    <section className="alpha-validation-cta" aria-label={title}>
      <div>
        <span>Feedback</span>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
      <div className="alpha-validation-actions">
        <FeedbackButton />
      </div>
    </section>
  );
};

export default AlphaValidationCTA;
