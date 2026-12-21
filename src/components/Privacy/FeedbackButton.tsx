import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FEEDBACK_FORM_URL } from '../../config/forms';
import './PrivacyControls.css';

export default function FeedbackButton({ className }: { className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) ref.current?.showModal();
  }, [open]);
  const id = useId();
  return <>
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}>Send feedback</button>
    {open && createPortal(
      <dialog ref={ref} className="lm-feedback" aria-labelledby={id} onClose={() => setOpen(false)}>
        <h2 id={id}>Share feedback safely</h2>
        <p>Describe the page or tool. Leave out patient details, lab reports, screenshots with identifying information, passwords and card numbers.</p>
        <p>The feedback form opens in a new tab.</p>
        <div className="lm-privacy-actions">
          <button type="button" onClick={() => ref.current?.close()}>Cancel</button>
          <a href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer" onClick={() => ref.current?.close()}>Open feedback form</a>
        </div>
      </dialog>, document.body
    )}
  </>;
}
