import { LiquidMetalButton } from './LiquidMetalButton';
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
import { categoryDetails, categoryTitle, useLanguage } from '../i18n';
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
  const { t, locale } = useLanguage();
  return (
    <section className="selection-screen">
      <div className="screen-heading">
        <span className="eyebrow">{t.selectEyebrow}</span>
        <h1>{t.selectTitle}</h1>
        <p>{t.selectDescription}</p>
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
                  {categoryTitle(c.id, locale)}
                </motion.strong>
                <span>{categoryDetails(c, locale).description}</span>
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
          <Mic size={15} /> {t.something}
        </p>
        <LiquidMetalButton className="button primary" disabled={!category} onClick={onContinue}>
          {t.continue}
        </LiquidMetalButton>
      </div>
    </section>
  );
}
