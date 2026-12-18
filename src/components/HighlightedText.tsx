import { Fragment } from 'react';

import { normalizeText, tokenMatches } from '../data/search';

/** Регулярка-разделитель: нечётные элементы результата split — это слова. */
const WORD_SPLIT = /([\p{L}\p{N}]+)/u;

interface HighlightedTextProps {
  /** Текст строки подсказки. */
  text: string;
  /** Поисковый запрос, совпадения с которым подсвечиваются. */
  query: string;
  className?: string;
}

/**
 * Подсвечивает в тексте слова, совпавшие с поисковым запросом.
 *
 * Сравнение идёт через {@link tokenMatches}, поэтому запрос «котел» подсветит
 * и «Котлы BAXI», а «теплый» — «Тёплый пол» (ё приводится к е).
 */
export function HighlightedText({ text, query, className }: HighlightedTextProps) {
  const terms = normalizeText(query)
    .split(' ')
    .filter((term) => term.length >= 2);

  if (terms.length === 0) return <>{text}</>;

  const chunks = text.split(WORD_SPLIT);

  return (
    <span className={className}>
      {chunks.map((chunk, index) => {
        // Чётные элементы — разделители (пробелы, знаки препинания).
        if (index % 2 === 0) return <Fragment key={index}>{chunk}</Fragment>;

        const word = normalizeText(chunk);
        const isMatched = terms.some((term) => tokenMatches(term, word));

        if (!isMatched) return <Fragment key={index}>{chunk}</Fragment>;

        return (
          <mark
            key={index}
            className="rounded-sm bg-brand-100 px-0.5 font-semibold text-brand-800"
          >
            {chunk}
          </mark>
        );
      })}
    </span>
  );
}

export default HighlightedText;
