import {
  Check,
  CornerDownRight,
  Feather,
  FileText,
  Globe2,
  Mic,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
export function Landing({ onStart }: { onStart: () => void }) {
  const [demo, setDemo] = useState(0);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="small-rule" /> LESS TYPING. MORE POSSIBILITY.
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Your voice.
            <br />
            <em>Officially heard.</em>
          </motion.h1>
          <p className="hero-description">
            Speak in your language. Get a professionally
            <br className="desktop-break" /> written letter in seconds.
          </p>
          <div className="hero-actions">
            <button className="button primary" onClick={onStart}>
              <Mic size={18} /> Create your letter
            </button>
            <a className="text-link" href="#how-it-works">
              <span className="play-circle">
                <Play size={10} fill="currentColor" />
              </span>{' '}
              See how it works
            </a>
          </div>
          <div className="hero-note">
            <span>बोलिए</span>
            <span className="tiny-dot" />
            <span>બોલો</span>
            <span className="tiny-dot" />
            <span>Just speak.</span>
            <div className="note-rule" />
            <span>No perfect words needed.</span>
          </div>
        </div>
        <motion.div
          className="hero-art"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-label">
            <span /> A LITTLE VOICE. A WORLD OF POSSIBILITY.
          </div>
          <motion.div
            key={demo}
            className="sample-paper"
            initial={{ opacity: 0, y: 30, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: 5 }}
            transition={{ duration: 0.65 }}
          >
            <div className="paper-top">
              <span>PERMISSION LETTER</span>
              <FileText size={13} />
            </div>
            <p className="sample-date">30 November 2026</p>
            <p>
              To,
              <br />
              The Principal
              <br />
              [Your college]
            </p>
            <p className="sample-subject">Subject: Permission to participate in a hackathon</p>
            <p>Respected Sir / Madam,</p>
            <p>
              I am writing to request your permission for our team to participate in the upcoming
              hackathon on 30 November.
            </p>
            <p>
              We also kindly request that our attendance be considered for the day of the event.
            </p>
            <p>Thank you for your consideration.</p>
            <p>
              Yours faithfully,
              <br />
              <span className="sample-signature">Your name</span>
            </p>
            <div className="paper-fold" />
          </motion.div>
          <button
            className="voice-example"
            onClick={() => setDemo((d) => d + 1)}
            aria-label="Replay the illustrative voice-to-letter transformation"
          >
            <div className="example-icon">
              <Mic size={17} />
            </div>
            <div>
              <div className="example-title">
                YOUR WORDS, YOUR WAY <span>हिन्दी</span>
              </div>
              <p>
                “Mujhe college ke principal ko
                <br />
                permission letter likhna hai…”
              </p>
            </div>
          </button>
          <div className="transformation">
            <span className="transform-line" />
            <Feather size={16} />
            <span>Thoughtfully put into words</span>
          </div>
          <div className="ready-badge">
            <span>
              <Check size={12} />
            </span>{' '}
            A letter, ready for the world.
          </div>
          <span className="example-disclaimer">
            Illustrative example · your letter uses your details
          </span>
        </motion.div>
      </section>
      <div className="trust-strip">
        <span>YOUR THOUGHTS. THE RIGHT WORDS.</span>
        <div>
          <Globe2 size={16} />
          <span>English, हिन्दी & ગુજરાતી</span>
        </div>
        <div>
          <ShieldCheck size={16} />
          <span>No sign-up. No barriers.</span>
        </div>
        <div>
          <FileText size={16} />
          <span>Ready for PDF & Word</span>
        </div>
      </div>
      <section className="how-section" id="how-it-works">
        <div className="section-intro">
          <div>
            <span className="eyebrow">FROM A THOUGHT TO A LETTER</span>
            <h2>As simple as speaking.</h2>
          </div>
          <p>
            You have something to say.
            <br />
            We help you put it on paper.
          </p>
        </div>
        <div className="steps-grid">
          {[
            {
              n: '01',
              icon: FileText,
              title: 'Choose your letter.',
              copy: 'A request, an application, a fresh start. Pick what you need.',
            },
            {
              n: '02',
              icon: Mic,
              title: 'Speak your thoughts.',
              copy: 'Your language. Your own words. Just tell us what’s on your mind.',
            },
            {
              n: '03',
              icon: CornerDownRight,
              title: 'Make it official.',
              copy: 'Review your letter, make it yours, and download. That’s it.',
            },
          ].map((s) => (
            <div className="how-step" key={s.n}>
              <div className="step-top">
                <span>{s.n}</span>
                <s.icon size={20} strokeWidth={1.4} />
              </div>
              <h3>{s.title}</h3>
              <p>{s.copy}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="accessibility-note">
        <span className="quote-mark">“</span>
        <h2>
          A language barrier shouldn’t
          <br />
          stand between you and <em>an opportunity.</em>
        </h2>
        <p>
          For the student asking for a chance. The citizen asking for change.
          <br />
          For everyone who knows what to say, but needs a hand writing it.
        </p>
        <button className="text-link" onClick={onStart}>
          Let’s put your voice on paper <Feather size={16} />
        </button>
      </section>
    </>
  );
}
