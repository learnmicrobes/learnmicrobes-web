import MembershipPreview, { casePassEnabled } from './MembershipPreview';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SUPPORT_EMAIL } from '../../config/contact';
import { supabase } from '../../lib/supabaseClient';
import { EXAM_PASS_ON_SALE } from '../../config/examPass';
import { trackEvent } from '../../utils/analytics';
import './ProPreview.css';

/**
 * A page that sells nothing. It describes what optional extras might exist one
 * day and asks which of them people would actually want, so the answer comes
 * from learners rather than from a guess. No prices, no checkout, no promises
 * about any certification exam.
 *
 * List only ideas that do not exist yet. Unlimited quizzes, saved progress with
 * weak-area review, and case study practice were removed from this list because
 * they are already free; a free feature offered here reads as one about to be
 * taken away. Keep each option's id when rewording it, so stored answers in
 * pro_waitlist still match.
 */

type Interest = {
  id: string;
  label: string;
  detail: string;
};

// The timed adaptive mock exam ('adaptive_mock_exam') left this list once it
// shipped at /mock-exam.
const INTERESTS: Interest[] = [
  {
    id: 'study_packs',
    label: 'Printable study packs',
    detail: 'Bench cards and summaries laid out to print and mark up on paper.'
  }
];

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const NOTE_LIMIT = 1000;

type Status = 'idle' | 'sending' | 'done' | 'error';

export default function ProPreview() {
  return casePassEnabled ? <MembershipPreview /> : <InterestPreview />;
}

function InterestPreview() {
  const [email, setEmail] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  // Guarded the way StudyQuiz guards quiz_started: StrictMode mounts effects
  // twice in development, and a view counted twice is a view counted wrong.
  const hasTrackedView = useRef(false);

  useEffect(() => {
    if (hasTrackedView.current) {
      return;
    }

    hasTrackedView.current = true;
    trackEvent('pro_page_viewed');
  }, []);

  const toggleInterest = (id: string) => {
    setInterests((current) => (
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    ));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const address = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(address)) {
      setStatus('error');
      setMessage('That does not look like an email address. Check it and try again.');
      return;
    }

    if (!supabase) {
      setStatus('error');
      setMessage('The list is not reachable right now. Please try again later.');
      return;
    }

    setStatus('sending');
    setMessage('');

    const { error } = await supabase.from('pro_waitlist').insert({
      email: address,
      interests,
      consent_text_version: 'feature-interest-2026-12-20',
      note: note.trim() ? note.trim().slice(0, NOTE_LIMIT) : null
    });

    if (error) {
      setStatus('error');
      setMessage('That did not save. Please try again in a moment.');
      return;
    }

    // Counts only, never the address or what anyone typed.
    setStatus('done');
    setMessage('Thanks. Your answers help decide what gets built.');
    setEmail('');
    setInterests([]);
    setNote('');
  };

  return (
    <div className="pro-page">
      <header className="pro-hero">
        <span className="pro-kicker">Learn Microbes Pro</span>
        <h1>What's next for Learn Microbes</h1>
        <p>
          Every learning resource on Learn Microbes is free today, including the Learn
          topics, the Atlas, the roadmaps and bench tools, the practice quiz, and the
          case studies. A free account saves your quiz history, Learn progress, and
          bookmarks. That is not changing.
        </p>
        <p>
          The first optional extra is here: the{' '}
          <Link to="/mock-exam">adaptive mock exam</Link>, a 100-question timed practice
          exam. Every free account gets one full attempt.{' '}
          {EXAM_PASS_ON_SALE
            ? 'The Exam Pass adds unlimited attempts for 90 days, as a one-time payment with a full refund within 14 days.'
            : 'An Exam Pass for unlimited attempts is coming soon.'}
        </p>
        <p>
          The ideas below are not built or priced yet, and this page is how we find out
          which of them, if any, is worth building.
        </p>
      </header>

      <section className="pro-options" aria-labelledby="pro-options-title">
        <h2 id="pro-options-title">What we are considering</h2>
        <ul className="pro-option-list">
          {INTERESTS.map((interest) => (
            <li key={interest.id}>
              <strong>{interest.label}</strong>
              <small>{interest.detail}</small>
            </li>
          ))}
        </ul>
      </section>

      <section className="pro-form-panel" aria-labelledby="pro-form-title">
        <h2 id="pro-form-title">Tell us what you would want</h2>
        <p className="pro-form-intro">
          Leave your email to hear if any of this gets built, and tick whatever you
          would actually use. Everything here is optional except the email.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="pro-field-label" htmlFor="pro-email">Email address</label>
          <input
            id="pro-email"
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={status === 'sending'}
            aria-describedby="pro-consent"
          />
          <p className="pro-consent" id="pro-consent">
            Email me about these features if they launch. <a href={'mailto:' + SUPPORT_EMAIL + '?subject=Unsubscribe'}>Email to unsubscribe</a>
          </p>

          <fieldset className="pro-interests">
            <legend>Which of these would you use?</legend>
            {INTERESTS.map((interest) => (
              <label key={interest.id} className="pro-checkbox">
                <input
                  type="checkbox"
                  checked={interests.includes(interest.id)}
                  onChange={() => toggleInterest(interest.id)}
                  disabled={status === 'sending'}
                />
                <span>{interest.label}</span>
              </label>
            ))}
          </fieldset>

          <label className="pro-field-label" htmlFor="pro-note">What would you want most? Leave out patient information.</label>
          <textarea
            id="pro-note"
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, NOTE_LIMIT))}
            rows={4}
            maxLength={NOTE_LIMIT}
            placeholder="Optional. Anything that would make studying here easier."
            disabled={status === 'sending'}
          />

          <button type="submit" className="pro-submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending...' : 'Send my answers'}
          </button>

          {message && (
            <p
              className={`pro-status ${status === 'error' ? 'error' : 'done'}`}
              role={status === 'error' ? 'alert' : 'status'}
            >
              {message}
            </p>
          )}
        </form>
      </section>

      <p className="pro-footnote">
        Learn Microbes is independent study material and is not affiliated with ASCP or
        any certifying body. Clinical decisions belong to licensed professionals
        following their own facility procedures. Questions? <Link to="/about">Read more about the project</Link>.
      </p>
    </div>
  );
}
