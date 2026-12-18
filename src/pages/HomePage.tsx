import { ArrowRight, Headphones, ShieldCheck, Sparkles, Truck } from 'lucide-react';

import { Link } from 'react-router-dom';

import { CategoryGrid } from '../components/CategoryGrid';
import { catalogCategories } from '../data/catalog';

/** Преимущества магазина — полоса под hero-блоком. */
const benefits = [
  {
    icon: Sparkles,
    title: 'Большой ассортимент',
    text: 'Более 30 000 позиций и самые привлекательные цены на рынке.',
  },
  {
    icon: Truck,
    title: 'Гибкая доставка',
    text: 'Свой склад и автопарк в Москве — привезём в удобное время.',
  },
  {
    icon: Headphones,
    title: 'Инженерный подход',
    text: 'Подберём оборудование и посчитаем проект бесплатно.',
  },
];

/** Hero-блок главной страницы. */
function Hero({ onOpenFeedback }: { onOpenFeedback: () => void }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink to-brand-800 px-6 py-12 text-white sm:px-10 sm:py-16">
      <div className="relative max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-white/20">
          <ShieldCheck className="size-3.5" />
          Гарантия до 5 лет на котельное оборудование
        </span>

        <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          Отопление и водоснабжение под ключ
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
          Котлы, радиаторы, трубопроводная система и сантехника от ведущих брендов. Консультация
          инженера — бесплатно.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-ink shadow-lg transition-transform duration-300 hover:-translate-y-0.5"
          >
            Перейти в каталог
            <ArrowRight className="size-4" />
          </Link>
          <button
            type="button"
            onClick={onOpenFeedback}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-white/10"
          >
            <Headphones className="size-4" />
            Подобрать оборудование
          </button>
        </div>
      </div>
    </section>
  );
}

/** Главная страница: hero, преимущества, сетка категорий и подсказка. */
export function HomePage({ onOpenFeedback }: { onOpenFeedback: () => void }) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4">
      <div className="pt-6">
        <Hero onOpenFeedback={onOpenFeedback} />
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {benefits.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="flex gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line"
          >
            <span className="h-fit rounded-xl bg-brand-50 p-3">
              <Icon className="size-5 text-brand-600" />
            </span>
            <div>
              <p className="font-semibold text-ink">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/55">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <CategoryGrid categories={catalogCategories} title="Каталог товаров" allHref="/catalog" />

      {/* Подсказка для демонстрации: все новые блоки открываются вручную. */}
      <section className="flex flex-col gap-4 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 p-5 text-sm text-ink/70 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-ink">Как посмотреть результат</p>
          <p className="mt-1 leading-relaxed">
            «Каталог товаров» в шапке открывает мега-меню, «Обратная связь» — модальную форму,
            а любой раздел каталога ведёт на страницу со списком товаров и фильтрами.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFeedback}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-accent-500/30 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl"
        >
          <Headphones className="size-4" />
          Открыть форму обратной связи
        </button>
      </section>
    </div>
  );
}

export default HomePage;
