import { useState } from 'react';
import { ArrowLeft, ChevronRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { CheckoutForm } from '../components/checkout/CheckoutForm';
import type { CheckoutData } from '../components/checkout/CheckoutForm';
import { OrderConfirmation } from '../components/checkout/OrderConfirmation';
import { OrderReview } from '../components/checkout/OrderReview';
import { cn } from '../lib/cn';
import { findProductById } from '../data/products';
import { useCart } from '../state/cart';

/** Заглушка для товаров без фото — тот же файл, что в каталоге. */
const NO_PHOTO_SRC = `${import.meta.env.BASE_URL}no-photo.jpg`;

/** Чекбокс выбора позиции. */
const CHECKBOX_CLASS = 'size-4 shrink-0 cursor-pointer accent-brand-500';

/** Шаги оформления: корзина → контактные данные → подтверждение → успех. */
type CartStep = 'cart' | 'checkout' | 'confirm' | 'done';

/**
 * Страница корзины: выбор позиций, изменение количества, удаление выбранных
 * или всей корзины, итог по выбранным и оформление заказа.
 * Выбор хранится как список **снятых** отметок — новые товары отмечены сразу.
 */
export function CartPage({ onOpenFeedback }: { onOpenFeedback: () => void }) {
  const navigate = useNavigate();
  const { lines, totalCount, totalPrice, updateQuantity, removeItem } = useCart();

  /** Текущий шаг оформления. */
  const [step, setStep] = useState<CartStep>('cart');
  /** Контактные данные, заполненные на втором шаге. */
  const [orderData, setOrderData] = useState<CheckoutData | null>(null);
  /** Черновик контактных данных — не теряется при возврате с шага подтверждения. */
  const [draft, setDraft] = useState<CheckoutData | null>(null);
  /** Снимок состава заказа — корзина после оформления очищается. */
  const [orderedItems, setOrderedItems] = useState<typeof selectedLines>([]);

  /** id позиций, с которых снят выбор. */
  const [deselectedIds, setDeselectedIds] = useState<string[]>([]);

  const isSelected = (productId: string) => !deselectedIds.includes(productId);
  const selectedLines = lines.filter((line) => isSelected(line.productId));
  const allSelected = lines.length > 0 && selectedLines.length === lines.length;
  const selectedQuantity = selectedLines.reduce((sum, line) => sum + line.quantity, 0);
  const selectedTotal = selectedLines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  // Шаг 2 — контактные данные.
  if (step === 'checkout') {
    return (
      <CheckoutForm
        initialData={draft}
        onBack={() => setStep('cart')}
        onAskQuestion={onOpenFeedback}
        onSubmit={(data) => {
          // Сохраняем черновик и переходим к подтверждению заказа.
          setDraft(data);
          setStep('confirm');
        }}
      />
    );
  }

  // Шаг 3 — подтверждение заказа.
  if (step === 'confirm' && draft) {
    return (
      <OrderReview
        data={draft}
        items={selectedLines}
        onBack={() => setStep('checkout')}
        onConfirm={() => {
          // Фиксируем состав заказа и убираем оформленные позиции из корзины.
          setOrderData(draft);
          setOrderedItems(selectedLines);
          selectedLines.forEach((line) => removeItem(line.productId));
          setDeselectedIds([]);
          setStep('done');
        }}
      />
    );
  }

  // Финальный экран — заказ принят.
  if (step === 'done' && orderData) {
    return (
      <OrderConfirmation
        data={orderData}
        items={orderedItems}
        onContinue={() => {
          setStep('cart');
          navigate('/catalog');
        }}
      />
    );
  }

  const toggleOne = (productId: string) => {
    setDeselectedIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  };

  const toggleAll = () => {
    setDeselectedIds(allSelected ? lines.map((line) => line.productId) : []);
  };

  const removeSelected = () => {
    selectedLines.forEach((line) => removeItem(line.productId));
    setDeselectedIds([]);
  };

  const clearCart = () => {
    lines.forEach((line) => removeItem(line.productId));
    setDeselectedIds([]);
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[1240px] px-4 py-20 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-white text-ink/40 ring-1 ring-line">
          <ShoppingCart className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-4 text-xl font-bold text-ink">В корзине пока пусто</p>
        <p className="mt-2 text-sm text-ink/55">Добавьте товары из каталога — они появятся здесь.</p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-brand-600"
        >
          Перейти в каталог
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-6">
      <nav
        aria-label="Хлебные крошки"
        className="flex flex-wrap items-center gap-1.5 text-xs text-ink/55"
      >
        <Link to="/" className="text-brand-600 transition-colors duration-200 hover:text-brand-800">
          Интернет-магазин ComTermo
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <Link
          to="/catalog"
          className="text-brand-600 transition-colors duration-200 hover:text-brand-800"
        >
          Каталог
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="text-ink/70">Корзина</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Корзина</h1>
          <p className="mt-1 text-sm text-ink/55">
            {lines.length} поз. · {totalCount} шт. на {totalPrice.toLocaleString('ru-RU')} руб.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Вернуться назад
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-line">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            className={CHECKBOX_CLASS}
          />
          Выбрать все
          <span className="text-ink/45">({lines.length})</span>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={removeSelected}
            disabled={selectedLines.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Удалить выбранные{selectedLines.length > 0 ? ` (${selectedLines.length})` : ''}
          </button>

          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors duration-200 hover:bg-red-50"
          >
            Очистить корзину
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ul className="flex flex-col gap-4">
          {lines.map((line) => {
            const product = findProductById(line.productId);
            const selected = isSelected(line.productId);

            return (
              <li
                key={line.productId}
                className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-line sm:flex-row sm:items-center"
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleOne(line.productId)}
                  aria-label={`Выбрать «${line.name}»`}
                  className={CHECKBOX_CLASS}
                />

                <img
                  src={product?.image ?? NO_PHOTO_SRC}
                  alt={line.name}
                  className="h-24 w-24 shrink-0 rounded-xl bg-paper object-contain"
                />

                <div className="min-w-0 flex-1">
                  <p className={cn('text-xs', selected ? 'text-ink/45' : 'text-ink/25')}>
                    Артикул: {product?.article ?? '—'}
                  </p>

                  <h2 className="mt-1 text-sm font-semibold leading-snug text-ink">
                    {product ? (
                      <Link
                        to={`/catalog/${product.categoryId}/${product.groupId}/${product.id}`}
                        className="transition-colors duration-200 hover:text-brand-700"
                      >
                        {line.name}
                      </Link>
                    ) : (
                      line.name
                    )}
                  </h2>

                  <p className="mt-1 text-xs text-ink/45">
                    {line.price.toLocaleString('ru-RU')} руб. за 1 шт.
                  </p>
                </div>

                {/* На узких экранах блок управления переносится на новую строку. */}
                <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap sm:justify-end sm:gap-4">
                  <div className="flex items-center rounded-xl border border-line bg-white p-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                      aria-label="Уменьшить количество"
                      className="grid size-9 place-items-center rounded-lg text-ink/60 transition-colors duration-200 hover:bg-paper hover:text-ink"
                    >
                      <Minus className="size-4" />
                    </button>

                    <span className="w-10 text-center text-sm font-semibold text-ink">
                      {line.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                      aria-label="Увеличить количество"
                      className="grid size-9 place-items-center rounded-lg text-ink/60 transition-colors duration-200 hover:bg-paper hover:text-ink"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>

                  {/* Сумма по позиции: без переносов и с табличными цифрами —
                      даже очень большие значения не ломают раскладку. */}
                  <span className="ml-auto shrink-0 whitespace-nowrap text-right text-lg font-bold tracking-tight text-ink tabular-nums">
                    {(line.price * line.quantity).toLocaleString('ru-RU')}&nbsp;руб.
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(line.productId)}
                    aria-label={`Удалить «${line.name}»`}
                    className="grid size-9 shrink-0 place-items-center rounded-lg text-ink/40 transition-colors duration-200 hover:bg-paper hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Итог считается только по выбранным позициям */}
        <aside className="flex flex-col gap-4 self-start rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line lg:sticky lg:top-40">
          <h2 className="text-lg font-bold text-ink">Итого</h2>

          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-ink/60">Выбрано</dt>
              <dd className="whitespace-nowrap font-semibold text-ink">
                {selectedLines.length} из {lines.length} · {selectedQuantity} шт.
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="text-ink/60">Доставка</dt>
              <dd className="whitespace-nowrap font-semibold text-ink">рассчитает менеджер</dd>
            </div>

            <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-line pt-3">
              <dt className="font-semibold text-ink">К оплате</dt>
              <dd className="whitespace-nowrap text-xl font-bold tracking-tight text-ink tabular-nums">
                {selectedTotal.toLocaleString('ru-RU')}&nbsp;руб.
              </dd>
            </div>
          </dl>

          <button
            type="button"
            disabled={selectedLines.length === 0}
            onClick={() => setStep('checkout')}
            className="w-full rounded-xl bg-accent-500 px-5 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-500/25 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl disabled:cursor-not-allowed disabled:bg-ink/20 disabled:shadow-none"
          >
            Оформить заказ
          </button>

          <p className="text-xs leading-relaxed text-ink/45">
            После отправки заявки менеджер подтвердит состав заказа, сроки доставки и способ оплаты.
          </p>

          <Link
            to="/catalog"
            className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors duration-200 hover:text-brand-800"
          >
            Продолжить покупки
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default CartPage;
