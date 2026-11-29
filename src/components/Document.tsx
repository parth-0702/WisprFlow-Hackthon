import { forwardRef } from 'react';
import type { Letter } from '../../shared/letter';
export const Document = forwardRef<HTMLElement, { letter: Letter }>(({ letter: l }, ref) => (
  <article
    ref={ref}
    className={`document language-${l.language}`}
    lang={l.language}
    aria-label="Letter preview"
  >
    <p className="letter-date">{l.date}</p>
    <p>
      {[l.recipientName, l.recipientDesignation, l.recipientOrganization, l.recipientAddress]
        .filter(Boolean)
        .join('\n')}
    </p>
    <p className="letter-subject">{l.subject}</p>
    <p>{l.salutation}</p>
    {l.bodyParagraphs.map((p, i) => (
      <p key={`${i}-${p}`}>{p}</p>
    ))}
    <div className="signature">
      <p>{l.closing}</p>
      <p>
        <strong>{l.signatureName}</strong>
        {l.senderDetails && (
          <>
            <br />
            {l.senderDetails}
          </>
        )}
      </p>
    </div>
  </article>
));
