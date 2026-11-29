import {
  Check,
  DoorOpen,
  FileCheck2,
  FileText,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  MessageSquareWarning,
  Mic,
  PenLine,
} from 'lucide-react';
import { motion } from 'motion/react';
import { categories, type Category } from '../../shared/letter';
const icons = [
  FileCheck2,
  MessageSquareWarning,
  DoorOpen,
  HandHeart,
  HeartHandshake,
  GraduationCap,
  FileText,
  PenLine,
];
export function LetterSelection({
  category,
  onSelect,
  onContinue,
}: {
  category: Category | null;
  onSelect: (c: Category) => void;
  onContinue: () => void;
}) {
  return (
    <section className="selection-screen">
      <div className="screen-heading">
        <span className="eyebrow">A SMALL STEP. A STRONG START.</span>
        <h1>What would you like to write?</h1>
        <p>Choose a letter. We’ll take care of the words.</p>
      </div>
      <div className="category-grid">
        {categories.map((c, i) => {
          const Icon = icons[i];
          return (
            <motion.button
              whileTap={{ scale: 0.985 }}
              className={`category ${category === c.id ? 'selected' : ''}`}
              key={c.id}
              onClick={() => onSelect(c.id)}
              aria-pressed={category === c.id}
            >
              <Icon className="category-icon" size={25} strokeWidth={1.35} />
              <span>
                <motion.strong layoutId={category === c.id ? 'selected-category' : undefined}>
                  {c.title}
                </motion.strong>
                <span>{c.description}</span>
              </span>
              <span className="selection-radio">
                {category === c.id && (
                  <motion.span layoutId="category-choice">
                    <Check size={12} />
                  </motion.span>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>
      <div className="selection-bottom">
        <p>
          <Mic size={15} /> All you need is something to say.
        </p>
        <button className="button primary" disabled={!category} onClick={onContinue}>
          Continue to voice studio
        </button>
      </div>
    </section>
  );
}
