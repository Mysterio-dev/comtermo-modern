import { catalogCategories, countCategoryProducts } from './catalog';
import { allProducts } from './products';
import type { Product } from './products';
import type { CatalogCategory, NavGroup } from '../types';

/* ------------------------------------------------------------------ */
/* Нормализация и сравнение словоформ                                  */
/* ------------------------------------------------------------------ */

/** Приводит строку к нижнему регистру, заменяет «ё» на «е» и убирает пунктуацию. */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9]+/g, ' ')
    .trim();
}

/** Разбивает строку на нормализованные слова. */
function toWords(value: string): string[] {
  const normalized = normalizeText(value);
  return normalized ? normalized.split(' ') : [];
}

/** Окончания русских словоформ — от длинных к коротким. */
const ENDINGS = [
  'ами',
  'ями',
  'ого',
  'его',
  'ому',
  'ему',
  'ыми',
  'ими',
  'ов',
  'ев',
  'ей',
  'ам',
  'ям',
  'ах',
  'ях',
  'ом',
  'ем',
  'ой',
  'ый',
  'ий',
  'ая',
  'яя',
  'ое',
  'ее',
  'ые',
  'ие',
  'ую',
  'юю',
  'а',
  'я',
  'о',
  'е',
  'у',
  'ю',
  'ы',
  'и',
  'ь',
  'й',
];

/** Отбрасывает типичное окончание: «газовый» и «газовые» дают один корень. */
function stem(word: string): string {
  if (!/[а-я]/.test(word)) return word;

  for (const ending of ENDINGS) {
    if (word.length - ending.length >= 3 && word.endsWith(ending)) {
      return word.slice(0, -ending.length);
    }
  }

  return word;
}

const VOWELS = /[аеиоуыэюя]/g;

/**
 * Качество совпадения слова запроса со словом текста:
 * 3 — точная словоформа или общая основа («котел» / «котел», «газовый» / «газовые»),
 * 2 — общий «скелет» из согласных (котел → ктл, котлы → ктл),
 * 1 — только начало слова («котел» → «котельная»), 0 — не совпало.
 */
function matchQuality(queryWord: string, word: string): number {
  if (!queryWord || !word) return 0;
  if (queryWord === word) return 3;

  const queryStem = stem(queryWord);
  const wordStem = stem(word);

  if (queryStem === wordStem) return 3;
  if (wordStem.startsWith(queryStem) || queryStem.startsWith(wordStem)) return 1;

  const querySkeleton = queryStem.replace(VOWELS, '');
  const wordSkeleton = wordStem.replace(VOWELS, '');

  return querySkeleton.length >= 3 && querySkeleton === wordSkeleton ? 2 : 0;
}

/**
 * Сравнивает словоформы запроса и текста: «котел» ↔ «котлы», «газовый» ↔ «газовые».
 * Сначала сравниваются основы слов, а если они разошлись — «скелеты» из согласных
 * (это спасает беглые гласные: котел → ктл, котлы → ктл).
 */
export function tokenMatches(queryWord: string, word: string): boolean {
  return matchQuality(queryWord, word) > 0;
}

/** Лучшее качество совпадения слова запроса со списком слов. */
function bestMatchQuality(queryWord: string, words: string[]): number {
  let best = 0;

  for (const word of words) {
    const quality = matchQuality(queryWord, word);
    if (quality > best) best = quality;
    if (best === 3) break;
  }

  return best;
}

/** Число + правильная форма слова «товар»: 1 товар, 2 товара, 5 товаров. */
export function pluralizeGoods(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return 'товар';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара';
  return 'товаров';
}

/* ------------------------------------------------------------------ */
/* Умные подсказки запросов                                            */
/* ------------------------------------------------------------------ */

/** Популярные запросы: показываются при пустом поле и в «ничего не найдено». */
export const POPULAR_QUERIES = [
  'Котлы',
  'Радиаторы отопления',
  'Насосы циркуляционные',
  'Водонагреватели',
  'Тёплый пол',
  'Дымоходы',
  'Кондиционеры',
  'Фильтры магистральные',
  'Смесители',
  'Тепловые завесы',
];

/** Исключения множественного числа для заголовков подсказок. */
const PLURAL_EXCEPTIONS: Record<string, string> = {
  котел: 'котлы',
};

/** Множественное число простого слова: «радиатор» → «радиаторы». */
function pluralizeWord(word: string): string {
  const lower = normalizeText(word);

  if (PLURAL_EXCEPTIONS[lower]) return PLURAL_EXCEPTIONS[lower];
  if (lower.endsWith('ь') || lower.endsWith('й')) return `${lower.slice(0, -1)}и`;
  if (lower.endsWith('а') || lower.endsWith('я')) {
    const base = lower.slice(0, -1);
    return /[кгхжшщч]$/.test(base) ? `${base}и` : `${base}ы`;
  }

  return `${lower}ы`;
}

/** Множественное число прилагательного в подсказке: «газовый настенный» → «газовые настенные». */
function pluralizeTail(tail: string): string {
  return tail
    .split(' ')
    .map((word) => {
      const lower = normalizeText(word);

      if (lower.endsWith('ый')) return `${lower.slice(0, -2)}ые`;
      if (lower.endsWith('ий')) return `${lower.slice(0, -2)}ие`;
      // «водяной» → «водяные», но «котельной» (родительный падеж) не трогаем.
      if (lower.endsWith('ой') && !lower.includes('ь')) return `${lower.slice(0, -2)}ые`;
      if (lower.endsWith('ая')) return `${lower.slice(0, -2)}ые`;
      if (lower.endsWith('яя')) return `${lower.slice(0, -2)}ие`;

      return word;
    })
    .join(' ');
}

interface QueryHint {
  /** Заголовочное слово в единственном числе («котел», «теплый пол»). */
  head: string;
  /** Продолжения запроса в единственном числе, от частых к редким. */
  tails: string[];
}

/**
 * Словарь «умных» продолжений: при вводе «котел» показываем
 * «котел двухконтурный», «котел электрический», «котел газовый настенный»…
 */
const QUERY_HINTS: QueryHint[] = [
  {
    head: 'котел',
    tails: [
      'газовый',
      'электрический',
      'двухконтурный',
      'твердотопливный',
      'газовый настенный',
      'газовый напольный',
      'отопительный',
      'BAXI',
      'Bosch',
      'Ariston',
      'Navien',
    ],
  },
  {
    head: 'радиатор',
    tails: ['отопления', 'алюминиевый', 'биметаллический', 'стальной', 'панельный'],
  },
  {
    head: 'насос',
    tails: ['циркуляционный', 'дренажный', 'скважинный', 'канализационный', 'фекальный'],
  },
  { head: 'водонагреватель', tails: ['накопительный', 'проточный', 'газовый', 'электрический'] },
  { head: 'конвектор', tails: ['настенный', 'внутрипольный', 'электрический', 'водяной'] },
  { head: 'дымоход', tails: ['коаксиальный', 'двустенный', 'одностенный'] },
  { head: 'горелка', tails: ['газовая', 'дизельная', 'пеллетная'] },
  { head: 'фильтр', tails: ['магистральный', 'механической очистки', 'для воды'] },
  { head: 'смеситель', tails: ['для кухни', 'для ванной', 'для умывальника'] },
  { head: 'унитаз', tails: ['подвесной', 'напольный'] },
  { head: 'кондиционер', tails: ['сплит-система', 'мобильный'] },
  { head: 'труба', tails: ['полипропиленовая', 'металлопластиковая', 'стальная'] },
  { head: 'коллектор', tails: ['котельной разводки', 'распределительный'] },
  { head: 'теплый пол', tails: ['водяной', 'кабельный', 'пленочный'] },
];

/** Собирает продолжения запроса по словарю подсказок. */
function resolveHint(queryTokens: string[]): string[] | null {
  for (const hint of QUERY_HINTS) {
    const headTokens = toWords(hint.head);
    if (queryTokens.length < headTokens.length) continue;

    const headMatched = headTokens.every((headToken, index) =>
      tokenMatches(queryTokens[index], headToken),
    );
    if (!headMatched) continue;

    // Пользователь ввёл слово в единственном числе или во множественном?
    const singularLast = headTokens[headTokens.length - 1];
    const pluralHeadTokens = headTokens.map((token, index) =>
      index === headTokens.length - 1 ? pluralizeWord(token) : pluralizeTail(token),
    );
    const pluralLast = pluralHeadTokens[pluralHeadTokens.length - 1];
    const lastHeadQueryToken = queryTokens[headTokens.length - 1];
    const isPlural = lastHeadQueryToken !== singularLast && lastHeadQueryToken === pluralLast;

    const prefix = (isPlural ? pluralHeadTokens : headTokens).join(' ');
    const extraTokens = queryTokens.slice(headTokens.length);

    const completions: string[] = [];

    for (const tail of hint.tails) {
      const tailWords = toWords(tail);
      if (extraTokens.length > tailWords.length) continue;

      // Уже введённая часть продолжения должна совпасть с его началом.
      const extraMatched = extraTokens.every((token, index) =>
        tokenMatches(token, tailWords[index]),
      );
      if (!extraMatched) continue;

      completions.push(`${prefix} ${isPlural ? pluralizeTail(tail) : tail}`);
    }

    if (completions.length > 0) return completions;
  }

  return null;
}

/** Названия разделов и групп: они и так попадают в блок «Разделы каталога». */
const CATALOG_LABELS = new Set(
  catalogCategories.flatMap((category) => [
    normalizeText(category.label),
    ...category.groups.map((group) => normalizeText(group.label)),
  ]),
);

/** Фразы-подкатегории из каталога: «Газовые котлы», «Тёплый пол» и т.п. */
const CATALOG_PHRASES: string[] = Array.from(
  new Set(
    catalogCategories.flatMap((category) =>
      category.groups.flatMap((group) => group.links.map((link) => link.label)),
    ),
  ),
).filter((phrase) => !CATALOG_LABELS.has(normalizeText(phrase)));

/** Оценка фразы каталога: чем раньше совпавшее слово — тем выше. */
function scorePhrase(phrase: string, queryTokens: string[]): number {
  const words = toWords(phrase);
  let score = 0;

  for (const token of queryTokens) {
    const index = words.findIndex((word) => tokenMatches(token, word));
    if (index === -1) return 0;
    score += index === 0 ? 5 : 3;
  }

  // Короткие фразы — выше длинных.
  return score - Math.min(words.length, 8) * 0.1;
}

/** Повторяет регистр первой буквы запроса: «Котел» → «Котел газовый». */
function capitalizeLike(query: string, phrase: string): string {
  if (!/^[A-ZА-ЯЁ]/.test(query)) return phrase;
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

/**
 * Умные подсказки поиска: продолжения запроса («котел» → «котел двухконтурный»)
 * и подходящие названия из каталога («Газовые котлы»).
 */
export function getQuerySuggestions(query: string, limit = 7): string[] {
  const trimmed = query.trim();
  const tokens = toWords(trimmed);
  if (tokens.length === 0) return [];

  const results: string[] = [];
  const seen = new Set<string>();

  const push = (phrase: string) => {
    const key = normalizeText(phrase);
    if (!key || seen.has(key)) return;
    seen.add(key);
    results.push(capitalizeLike(trimmed, phrase));
  };

  const hintCompletions = resolveHint(tokens);
  if (hintCompletions) {
    // Под продолжения оставляем место и для фраз из каталога.
    hintCompletions.slice(0, Math.max(1, limit - 2)).forEach(push);
  }

  const catalogMatches = CATALOG_PHRASES.map((phrase) => ({
    phrase,
    score: scorePhrase(phrase, tokens),
  }))
    .filter((item) => item.score > 0)
    .sort((first, second) => second.score - first.score)
    .map((item) => item.phrase);

  for (const phrase of catalogMatches) {
    if (results.length >= limit) break;
    push(phrase);
  }

  return results.slice(0, limit);
}

/* ------------------------------------------------------------------ */
/* Поиск по товарам                                                    */
/* ------------------------------------------------------------------ */

export interface ProductSearchHit {
  product: Product;
  score: number;
}

interface IndexedProduct {
  product: Product;
  nameWords: string[];
  brandWords: string[];
  groupWords: string[];
  categoryWords: string[];
}

const PRODUCT_INDEX: IndexedProduct[] = allProducts.map((product) => ({
  product,
  nameWords: toWords(product.name),
  brandWords: toWords(product.brand),
  groupWords: toWords(product.groupLabel),
  categoryWords: toWords(product.categoryLabel),
}));

/** Оценка товара: каждое слово запроса должно найтись хотя бы в одном из полей. */
function scoreProduct(entry: IndexedProduct, tokens: string[]): number {
  const { product } = entry;
  let score = 0;

  for (const token of tokens) {
    let tokenScore = 0;

    if (product.article.startsWith(token)) tokenScore += 5;

    const nameQuality = bestMatchQuality(token, entry.nameWords);
    if (nameQuality > 0) {
      tokenScore += nameQuality * 2.5;
      // Совпадение с самого начала слова ценится чуть выше.
      if (entry.nameWords.some((word) => word.startsWith(token))) tokenScore += 1;
    }

    const brandQuality = bestMatchQuality(token, entry.brandWords);
    if (brandQuality > 0) tokenScore += brandQuality * 2;

    const groupQuality = bestMatchQuality(token, entry.groupWords);
    if (groupQuality > 0) tokenScore += groupQuality * 1.5;

    const categoryQuality = bestMatchQuality(token, entry.categoryWords);
    if (categoryQuality > 0) tokenScore += categoryQuality;

    if (tokenScore === 0) return 0;
    score += tokenScore;
  }

  // Лёгкий бонус за то, что товар можно купить прямо сейчас.
  if (product.status === 'in-stock') score += 0.3;
  if (product.discount) score += 0.2;

  return score;
}

/**
 * Поиск товаров. Сначала ищем строгое совпадение всех слов запроса;
 * если ничего не нашлось (например, «котел двухконтурный»), смягчаем условие
 * и ищем по любому из слов — так пользователь не упирается в пустую выдачу.
 * В мягком режиме первое слово запроса весит больше остальных: в русских
 * запросах «котел газовый» главное слово обычно стоит первым.
 */
export function searchProducts(query: string, limit?: number): ProductSearchHit[] {
  const tokens = toWords(query);
  if (tokens.length === 0) return [];

  const hits: ProductSearchHit[] = [];

  for (const entry of PRODUCT_INDEX) {
    const score = scoreProduct(entry, tokens);
    if (score > 0) hits.push({ product: entry.product, score });
  }

  if (hits.length === 0 && tokens.length > 1) {
    for (const entry of PRODUCT_INDEX) {
      let softScore = 0;

      tokens.forEach((token, index) => {
        const weight = index === 0 ? 1 : 0.5;
        softScore += scoreProduct(entry, [token]) * weight;
      });

      if (softScore > 0) hits.push({ product: entry.product, score: softScore });
    }
  }

  hits.sort(
    (first, second) => second.score - first.score || first.product.price - second.product.price,
  );

  return typeof limit === 'number' ? hits.slice(0, limit) : hits;
}

/* ------------------------------------------------------------------ */
/* Поиск по разделам и группам каталога                                */
/* ------------------------------------------------------------------ */

export interface CatalogSearchHit {
  category: CatalogCategory;
  group?: NavGroup;
  /** Куда ведёт клик: раздел или товарная группа. */
  href: string;
  /** Заголовок строки: название группы или раздела. */
  label: string;
  /** Пояснение: раздел · количество товаров. */
  hint: string;
  score: number;
}

/** Оценка названия раздела/группы: все слова запроса должны совпасть. */
function scoreLabel(label: string, tokens: string[]): number {
  const words = toWords(label);
  let score = 0;

  for (const token of tokens) {
    const index = words.findIndex((word) => tokenMatches(token, word));
    if (index === -1) return 0;
    score += index === 0 ? 4 : 2;
  }

  return score;
}

/** Разделы и товарные группы, подходящие под запрос. */
export function searchCatalog(query: string, limit = 4): CatalogSearchHit[] {
  const tokens = toWords(query);
  if (tokens.length === 0) return [];

  const hits: CatalogSearchHit[] = [];

  for (const category of catalogCategories) {
    const categoryScore = scoreLabel(category.label, tokens);
    if (categoryScore > 0) {
      hits.push({
        category,
        href: category.href,
        label: category.label,
        hint: `${category.groups.length} групп · ${countCategoryProducts(category).toLocaleString(
          'ru-RU',
        )} товаров`,
        score: categoryScore,
      });
    }

    for (const group of category.groups) {
      const groupScore = scoreLabel(group.label, tokens);
      if (groupScore > 0) {
        hits.push({
          category,
          group,
          href: group.href,
          label: group.label,
          hint: `${category.label} · ${group.count.toLocaleString('ru-RU')} товаров`,
          score: groupScore + 1,
        });
      }
    }
  }

  return hits.sort((first, second) => second.score - first.score).slice(0, limit);
}
