import type { CSSProperties } from 'react';

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg className="brand-outline" viewBox="0 0 34 38" fill="none">
        <path
          d="M8 5.5h18a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H14l-8 5v-5a4 4 0 0 1-4-4v-15a4 4 0 0 1 4-4Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className="brand-wave">
        {[7, 13, 19, 11, 6].map((height, index) => (
          <span key={index} style={{ height, '--bar': index } as CSSProperties} />
        ))}
      </span>
    </span>
  );
}
