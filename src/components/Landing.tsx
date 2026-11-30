import { LiquidMetalButton } from './LiquidMetalButton';
import { CornerDownRight, Feather, FileText, Globe2, Mic, Play, ShieldCheck } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { homeContent, useLanguage } from '../i18n';
export function Landing({
  onStart,
  entranceDelay = 0,
}: {
  onStart: () => void;
  entranceDelay?: number;
}) {
  const [demo, setDemo] = useState(0);
  const { t, locale } = useLanguage();
  const copy = homeContent[locale];
  const [openingDelay] = useState(entranceDelay);
  const reducedMotion = useReducedMotion();
  const delay = reducedMotion ? 0 : openingDelay;
  const reveal = { hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } };
  return (
    <>
      <section className="hero" aria-labelledby="landing-title">
        <motion.div
          className="hero-copy"
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: reducedMotion ? 0 : 0.09, delayChildren: delay }}
        >
          <motion.div className="eyebrow" variants={reveal}>
            <span className="small-rule" /> {t.heroEyebrow}
          </motion.div>
          <motion.h1 id="landing-title" variants={reveal} transition={{ type: 'spring', stiffness: 120, damping: 22 }}>
            {t.heroFirst}
            <br />
            <em>{t.heroSecond}</em>
          </motion.h1>
          <motion.p className="hero-description" variants={reveal}>
            {t.heroDescription}
          </motion.p>
          <motion.div className="hero-actions" variants={reveal}>
            <LiquidMetalButton className="button primary" onClick={onStart}>
              <Mic size={18} /> {t.heroCreate}
            </LiquidMetalButton>
            <a className="text-link" href="#how-it-works">
              <span className="play-circle">
                <Play size={10} fill="currentColor" />
              </span>{' '}
              {t.watch}
            </a>
          </motion.div>
          <motion.div className="hero-note" variants={reveal}>
            <span>बोलिए</span>
            <span className="tiny-dot" />
            <span>બોલો</span>
            <span className="tiny-dot" />
            <span>{copy.justSpeak}</span>
            <div className="note-rule" />
            <span>{copy.noPerfect}</span>
          </motion.div>
        </motion.div>
        <motion.div
          className="hero-art"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 23, delay }}
        >
          <div className="voice-bloom" aria-hidden="true" />
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-label">
            <span /> A LITTLE VOICE. A WORLD OF POSSIBILITY.
          </div>
          <motion.div
            key={demo}
            className="sample-paper"
            initial={{ opacity: 0, y: 30, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: 2 }}
            transition={{
              type: 'spring',
              stiffness: 95,
              damping: 19,
              delay: reducedMotion ? 0 : demo ? 0.3 : delay + 0.3,
            }}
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
          <motion.button
            className="voice-example"
            onClick={() => setDemo((d) => d + 1)}
            aria-label="Replay the illustrative voice-to-letter transformation"
            initial={{ opacity: 0, y: 15, rotate: 0 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            whileHover={{ y: -5, rotate: 0 }}
            whileTap={{ scale: 0.97 }}
            transition={{
              type: 'spring',
              stiffness: 220,
              damping: 22,
              opacity: { delay: reducedMotion ? 0 : delay + 0.2, duration: 0.3 },
            }}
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
          </motion.button>
          <div className="transformation">
            <span className="transform-line" />
            <Feather size={16} />
            <span>Thoughtfully put into words</span>
          </div>
          <span className="example-disclaimer">
            Illustrative example · your letter uses your details
          </span>
        </motion.div>
      </section>
      <div className="trust-strip landing-trust-strip">
        <span>YOUR THOUGHTS. THE RIGHT WORDS.</span>
        <div>
          <Globe2 size={16} />
          <span>English, हिन्दी & ગુજરાતી</span>
        </div>
        <div>
          <ShieldCheck size={16} />
          <span>{copy.noSignup}</span>
        </div>
        <div>
          <FileText size={16} />
          <span>{copy.exports}</span>
        </div>
      </div>
      <section className="how-section" id="how-it-works" aria-labelledby="how-title">
        <motion.div
          className="section-intro"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
        >
          <div>
            <span className="eyebrow">{copy.eyebrow}</span>
            <h2 id="how-title">{copy.title}</h2>
          </div>
          <p>{copy.intro}</p>
        </motion.div>
        <div className="steps-grid">
          {[
            {
              n: '01',
              icon: FileText,
              title: copy.steps[0][0],
              copy: copy.steps[0][1],
            },
            {
              n: '02',
              icon: Mic,
              title: copy.steps[1][0],
              copy: copy.steps[1][1],
            },
            {
              n: '03',
              icon: CornerDownRight,
              title: copy.steps[2][0],
              copy: copy.steps[2][1],
            },
          ].map((s, i) => (
            <motion.div
              className="how-step"
              key={s.n}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              whileHover={reducedMotion ? undefined : { y: -4 }}
              transition={{
                type: 'spring',
                stiffness: 180,
                damping: 24,
                opacity: { duration: 0.4, delay: i * 0.08 },
              }}
            >
              <div className="step-top">
                <span>{s.n}</span>
                <s.icon size={20} strokeWidth={1.4} />
              </div>
              <h3>{s.title}</h3>
              <p>{s.copy}</p>
            </motion.div>
          ))}
        </div>
      </section>
      <motion.section
        className="accessibility-note"
        aria-labelledby="accessibility-title"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
      >
        <span className="quote-mark">“</span>
        <h2 id="accessibility-title">
          {copy.accessFirst}
          <br />
          <em>{copy.accessSecond}</em>
        </h2>
        <p>{copy.accessCopy}</p>
        <button className="text-link" onClick={onStart}>
          {t.heroCreate} <Feather size={16} />
        </button>
      </motion.section>
    </>
  );
}
