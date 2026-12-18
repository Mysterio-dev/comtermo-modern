import { Clock, Headphones, Mail, MapPin, Phone, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Logo } from './Logo';

interface FooterProps {
  /** Открывает модальную форму обратной связи (кнопка «Написать нам»). */
  onOpenFeedback: () => void;
}

/** Столбец «Компания «ComTermo»». */
const companyLinks = [
  { label: 'О компании', href: '/about' },
  { label: 'Новости', href: '/news' },
  { label: 'Контакты', href: '/contacts' },
  { label: 'Производители', href: '/brands' },
];

/** Столбец «Информация». */
const infoLinks = [
  { label: 'Доставка', href: '/delivery' },
  { label: 'Оплата', href: '/payment' },
  { label: 'Гарантия на товары', href: '/warranty' },
  { label: 'Сертификаты', href: '/certificates' },
  { label: 'Политика конфиденциальности', href: '/privacy' },
];

/** Контакты магазина. */
const contacts = {
  phone: '+7 (495) 643-18-90',
  phoneHref: 'tel:+74956431890',
  email: 'info@comtermo.ru',
  emailHref: 'mailto:info@comtermo.ru',
  address: 'г. Москва, ул. Дорожная, д. 54, к. 5, офис 301',
  addressNote: 'Таможенный терминал «Чертановский»',
  hours: 'пн–пт 9:00–18:00',
};

/** Рейтинг организации (в продакшене подставляется виджетом Яндекса). */
const rating = {
  value: 4.5,
  label: '4,5',
  caption: 'Рейтинг организации в Яндексе',
  href: 'https://yandex.ru/maps',
};

/** Ссылка футера: светлая, с мягким сдвигом на hover. */
const linkClass =
  'inline-flex text-sm text-white/65 transition-all duration-200 hover:translate-x-0.5 hover:text-white';

/** Заголовок столбца. */
function ColumnTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-sm font-bold tracking-wide text-white">{children}</h2>;
}

/** Пять звёзд с поддержкой дробной оценки (например, 4,5). */
function StarsRating({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.min(1, Math.max(0, value - index));

        return (
          <span key={index} className="relative block size-3.5">
            <Star className="absolute inset-0 size-3.5 text-ink/20" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="size-3.5 fill-accent-400 text-accent-400" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Футер сайта: тёмная фирменная подложка (#303030), три информационных столбца,
 * карточка рейтинга организации, логотип с копирайтом и юридический дисклеймер.
 */
export function Footer({ onOpenFeedback }: FooterProps) {
  return (
    <footer className="mt-16 bg-ink text-white/70">
      {/* Тонкая полоса в цветах логотипа — визуальная связка с шапкой. */}
      <div
        className="h-1 w-full bg-gradient-to-r from-accent-500 via-accent-500 to-brand-500"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Компания */}
          <nav aria-label="Компания «ComTermo»">
            <ColumnTitle>Компания «ComTermo»</ColumnTitle>
            <ul className="mt-5 space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Информация */}
          <nav aria-label="Информация">
            <ColumnTitle>Информация</ColumnTitle>
            <ul className="mt-5 space-y-3">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Контакты */}
          <div>
            <ColumnTitle>Контакты</ColumnTitle>

            <a
              href={contacts.phoneHref}
              className="mt-5 flex items-center gap-2 text-lg font-bold text-white transition-colors duration-200 hover:text-brand-300"
            >
              <Phone className="size-4 text-brand-400" aria-hidden="true" />
              {contacts.phone}
            </a>

            <a
              href={contacts.emailHref}
              className="mt-2 inline-flex items-center gap-2 text-sm text-white/65 transition-colors duration-200 hover:text-white"
            >
              <Mail className="size-4 text-brand-400" aria-hidden="true" />
              {contacts.email}
            </a>

            <p className="mt-4 flex gap-2 text-sm leading-relaxed text-white/65">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" aria-hidden="true" />
              <span>
                {contacts.address}
                <span className="block text-white/40">({contacts.addressNote})</span>
              </span>
            </p>

            <p className="mt-3 flex items-center gap-2 text-sm text-white/65">
              <Clock className="size-4 shrink-0 text-brand-400" aria-hidden="true" />
              {contacts.hours}
            </p>

            <button
              type="button"
              onClick={onOpenFeedback}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-white/20"
            >
              <Headphones className="size-4 text-accent-400" aria-hidden="true" />
              Написать нам
            </button>
          </div>

          {/* Рейтинг организации */}
          <div className="lg:pl-6">
            <ColumnTitle>Мы на картах</ColumnTitle>

            <a
              href={rating.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${rating.caption}: ${rating.label} из 5`}
              className="mt-5 inline-flex items-center gap-3 rounded-xl bg-white p-3 shadow-lg transition-transform duration-300 hover:-translate-y-0.5"
            >
              {/* Плейсхолдер-метка Яндекса: в продакшене здесь официальный виджет. */}
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#fc3f1d] text-xs font-black text-white">
                Я
              </span>
              <span className="flex flex-col">
                <span className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-ink">{rating.label}</span>
                  <StarsRating value={rating.value} />
                </span>
                <span className="text-[10px] font-medium text-ink/50">{rating.caption}</span>
              </span>
            </a>

            <p className="mt-4 text-xs leading-relaxed text-white/50">
              Работаем с юридическими лицами и частными клиентами: подберём оборудование,
              рассчитаем проект и организуем доставку.
            </p>
          </div>
        </div>

        {/* Логотип, копирайт и юридический дисклеймер. */}
        <div className="mt-12 flex flex-col gap-8 border-t border-white/10 pt-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex shrink-0 flex-col gap-2">
            <Logo tone="light" className="h-9" />
            <p className="text-xs leading-relaxed text-white/50">
              © Ком Термо, 2005–2026
              <span className="block">Все права защищены</span>
            </p>
          </div>

          <p className="max-w-3xl text-xs leading-relaxed text-white/40">
            Информация на нашем сайте носит исключительно информационный характер и ни при каких
            условиях материалы и цены, размещённые на сайте, не являются публичной офертой.
            Информацию о товарах, их наличие и цены вы можете уточнить у наших менеджеров.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
