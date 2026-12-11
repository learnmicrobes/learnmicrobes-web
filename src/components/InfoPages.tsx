import React, { useState } from 'react';
import { SUPPORT_EMAIL } from '../config/contact';
import './About.css';

type InfoPageKey = 'disclaimer' | 'terms' | 'privacy' | 'refund' | 'faq' | 'mission';

type InfoPageProps = {
  page: InfoPageKey;
};

const infoPages: Record<InfoPageKey, {
  kicker: string;
  title: string;
  intro: string;
  sections: Array<{
    title: string;
    body: string;
  }>;
}> = {
  disclaimer: {
    kicker: 'Disclaimer',
    title: 'Educational review, not medical or exam-policy advice',
    intro: 'For study purposes only. Not a substitute for clinical judgment or official references. Learn Microbes is built for clinical microbiology learning and review. It is not a substitute for professional judgment, institutional procedures, or official certification requirements.',
    sections: [
      {
        title: 'Educational use',
        body: 'Content is intended for study support, bench-concept review, and classroom-style learning. It should not be used as the sole source for clinical decisions.'
      },
      {
        title: 'Certification review',
        body: 'Learn Microbes is not an official ASCP product and does not replace ASCP content guidelines, eligibility rules, exam policies, or official study materials.'
      },
      {
        title: 'Clinical practice',
        body: 'Laboratory work should follow validated procedures, current standards, local policies, supervisor guidance, and appropriate safety escalation.'
      }
    ]
  },
  terms: {
    kicker: 'Terms of Use',
    title: 'Use Learn Microbes as a learning resource',
    intro: 'These plain-language terms describe the expected use of Learn Microbes.',
    sections: [
      {
        title: 'Acceptable use',
        body: 'Use the site for personal study, education, teaching support, and clinical microbiology review. Do not misuse the platform, interfere with service availability, or attempt unauthorized access.'
      },
      {
        title: 'Content limits',
        body: 'Content may change. We aim for accuracy, but errors can occur, and official or local sources should be used when requirements matter.'
      },
      {
        title: 'Ownership',
        body: 'Learn Microbes text, diagrams, visuals, and interface elements are provided for educational use and should not be copied into a competing product without permission.'
      },
      {
        title: 'Free account and the free mock exam',
        body: 'Learn, the Atlas, the Tools, and the Study Quiz are free. The adaptive mock exam needs a free account, and each account includes one full mock exam at no cost.'
      },
      {
        title: 'The Exam Pass',
        body: 'The Exam Pass is a one-time purchase that gives the account you bought it with 90 days of unlimited adaptive mock exams, starting when your payment goes through. It is not a subscription and does not renew or charge you again. If you buy another pass while one is active, the new 90 days are added to the end of the current pass. A pass belongs to one account, so please do not share your sign-in.'
      },
      {
        title: 'Payments and prices',
        body: 'Payments are handled by Stripe. At checkout the Exam Pass is sold through Link, a Stripe service, which processes your payment, adds any sales tax, and sends your receipt. Prices may change, but a change never affects a pass you already bought. Refunds follow the Refund Policy.'
      },
      {
        title: 'What a pass does not promise',
        body: 'Mock exam scores are a study signal, not a prediction. The Exam Pass does not guarantee that you will pass a certification exam, and Learn Microbes is not affiliated with ASCP or any certifying body.'
      }
    ]
  },
  privacy: {
    kicker: 'Privacy Policy',
    title: 'A practical privacy summary',
    intro: 'What Learn Microbes collects, why, and which services handle it. We do not sell your data.',
    sections: [
      {
        title: 'Account data',
        body: 'When you sign in, we store your email address, profile, bookmarks, Learn progress, and quiz attempts so your study activity follows your account. We also record when you start a mock exam, so each account gets its one free attempt. On the quiz leaderboard, which only signed-in learners can see, you appear under a display name only if you choose one; otherwise you are shown as "Learner" and your rank.'
      },
      {
        title: 'Authentication',
        body: 'Accounts are handled by Supabase. Google sign-in is available, and password resets are sent to the email address on your account.'
      },
      {
        title: 'Analytics',
        body: 'We use Google Analytics to see which pages and tools are used, such as page views, quizzes started, and visual cards opened. Google Analytics uses cookies and records your device, browser, approximate location, and how you reached the site. We do not send your name or email address to Google Analytics.'
      },
      {
        title: 'Stored in your browser',
        body: 'Your sign-in session and study settings, such as streaks and missed questions, are saved in your browser, and the site caches its own files so it loads faster and works offline. Clearing your browser data removes them.'
      },
      {
        title: 'Exam Pass purchases',
        body: 'If you buy an Exam Pass, Stripe and Link collect your payment details and email address at checkout. Learn Microbes never sees your card number. Stripe tells us that a payment went through, and we store a record of it with your account: the payment reference, the amount and currency, and when your pass starts and ends. We keep these records for accounting and refunds. If you delete your account, the record stays but is no longer linked to you.'
      },
      {
        title: 'Other services',
        body: 'The site is hosted on GitHub Pages, account data is stored with Supabase, and fonts load from Google Fonts. The coffee link in the footer opens Buy Me a Coffee, which handles anything you choose to send there; Learn Microbes never sees your payment details. Stripe handles Exam Pass payments. Each of these services has its own privacy policy.'
      },
      {
        title: 'Feedback, contact, and deletion',
        body: `If you send feedback or email Learn Microbes, we use what you share to respond and improve the site. To get a copy of your account data or have it deleted, email ${SUPPORT_EMAIL}.`
      }
    ]
  },
  refund: {
    kicker: 'Refund Policy',
    title: 'Exam Pass refunds',
    intro: 'If the Exam Pass is not right for you, you can get your money back within 14 days of buying it.',
    sections: [
      {
        title: 'Full refund within 14 days',
        body: `Email ${SUPPORT_EMAIL} within 14 days of your purchase and we will refund the full price. You do not need to give a reason, and it does not matter how many mock exams you took.`
      },
      {
        title: 'How to ask',
        body: 'Send the email address you used at checkout, or the receipt from Link. We answer refund emails within 2 business days.'
      },
      {
        title: 'What happens after a refund',
        body: 'The refund goes back to the card or wallet you paid with. Your bank may take 5 to 10 business days to show it. The pass ends as soon as the refund is made. Your quiz history and past mock exam results stay in your account.'
      },
      {
        title: 'After 14 days',
        body: 'Refunds after 14 days are not guaranteed. If something went wrong, such as a charge you do not recognize or a pass that never unlocked, email us anyway and we will look into it.'
      },
      {
        title: 'Charged twice',
        body: 'If you bought two passes by mistake, we will refund the extra one at any time.'
      },
      {
        title: 'Who processes your refund',
        body: 'The Exam Pass is sold through Link, a Stripe service, so refunds are paid out through Stripe. Link may also review a refund request you send to them directly, under their own terms. If you dispute the charge with your bank instead, the pass ends when the dispute is opened.'
      }
    ]
  },
  faq: {
    kicker: 'FAQ',
    title: 'Common Learn Microbes questions',
    intro: 'Quick answers for students, reviewees, and clinical microbiology learners.',
    sections: [
      {
        title: 'Is Learn Microbes official ASCP content?',
        body: 'No. Learn Microbes is independent educational review. Use official ASCP resources for final certification requirements and exam policies.'
      },
      {
        title: 'Do I need a username?',
        body: 'No separate username is used. Sign in with your email/password account or Google sign-in.'
      },
      {
        title: 'What is still being built?',
        body: 'Learn Microbes is actively developed. New Learn pages, bench cards, and practice questions are added regularly, and saved-progress features are still growing. Tell us what is confusing or missing.'
      }
    ]
  },
  mission: {
    kicker: 'Mission and Vision',
    title: 'Make clinical microbiology easier to reason through',
    intro: 'Learn Microbes is designed around bench logic: what you see, what it means, what to test next, and when to escalate.',
    sections: [
      {
        title: 'Mission',
        body: 'Help learners build practical microbiology reasoning through clear roadmaps, visual reactions, biochemical interpretation, safety cues, and focused practice.'
      },
      {
        title: 'Vision',
        body: 'Become a premium clinical microbiology study platform that feels like a bench reference, a lab notebook, and a guided review path in one place.'
      },
      {
        title: 'Product direction',
        body: 'Current work prioritizes useful study workflows, saved progress, quiz history, organism identification support, and polished mobile-friendly review tools.'
      }
    ]
  }
};

export default function InfoPage({ page }: InfoPageProps) {
  const content = infoPages[page];
  const [openFaqIndex, setOpenFaqIndex] = useState(-1);

  if (page === 'faq') {
    return (
      <div className="about-container">
        <div className="about-header-card">
          <div className="about-subtitle">{content.kicker}</div>
          <h1 className="about-title">{content.title}</h1>
          <p className="about-description">{content.intro}</p>
        </div>

        <div className="faq-accordion-card">
          {content.sections.map((section, index) => {
            const isOpen = openFaqIndex === index;
            const panelId = `faq-answer-${index}`;

            return (
              <div className={`faq-accordion-item ${isOpen ? 'open' : ''}`} key={section.title}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                >
                  <span>{section.title}</span>
                  <span className="faq-accordion-icon" aria-hidden="true">{isOpen ? '-' : '+'}</span>
                </button>
                {isOpen && (
                  <p id={panelId}>{section.body}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="about-container">
      <div className="about-header-card">
        <div className="about-subtitle">{content.kicker}</div>
        <h1 className="about-title">{content.title}</h1>
        <p className="about-description">{content.intro}</p>
      </div>

      <div className="about-statement-card">
        {content.sections.map((section) => (
          <div className="about-statement" key={section.title}>
            <h3>{section.title}</h3>
            <p>{section.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
