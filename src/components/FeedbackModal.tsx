import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent, FormEvent, ReactNode } from "react";
import {
  Building2,
  CircleCheck,
  FileText,
  Hash,
  LoaderCircle,
  Mail,
  MessageSquare,
  Paperclip,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "../lib/cn";

/* ------------------------------------------------------------------ */
/* Типы и константы                                                   */
/* ------------------------------------------------------------------ */

/** Вкладки формы: обращение к менеджеру и письмо руководителю. */
export type FeedbackTab = "feedback" | "director";

type FieldName = "name" | "phone" | "email" | "orderNumber" | "message";

interface FeedbackFormValues {
  name: string;
  phone: string;
  email: string;
  orderNumber: string;
  message: string;
}

type SubmitStatus = "idle" | "submitting" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const MIN_PHONE_DIGITS = 11;
const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 МБ
const ACCEPTED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "zip",
  "rar",
  "dwg",
];
const FILE_INPUT_ACCEPT = ACCEPTED_EXTENSIONS.map(
  (extension) => `.${extension}`,
).join(",");

const INITIAL_VALUES: FeedbackFormValues = {
  name: "",
  phone: "",
  email: "",
  orderNumber: "",
  message: "",
};

/** Описание вкладок: текст-приглашение и подписи поля сообщения. */
const TABS: Array<{
  id: FeedbackTab;
  label: string;
  intro: ReactNode;
  messageLabel: string;
  messagePlaceholder: string;
  withOrderNumber: boolean;
}> = [
  {
    id: "feedback",
    label: "Обратная связь",
    intro: (
      <>
        <p className="font-semibold text-ink">
          Мы ценим каждого нашего клиента!
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Здесь вы можете{" "}
          <strong className="font-semibold text-ink">отправить вопрос</strong>{" "}
          либо{" "}
          <strong className="font-semibold text-ink">
            спецификацию для расчёта стоимости заказа
          </strong>{" "}
          нашим менеджерам, заполнив форму ниже.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Мы обязательно Вам ответим!
        </p>
      </>
    ),
    messageLabel: "Ваш вопрос",
    messagePlaceholder:
      "Опишите вопрос или вставьте перечень оборудования для расчёта стоимости…",
    withOrderNumber: true,
  },
  {
    id: "director",
    label: "Письмо руководителю",
    intro: (
      <>
        <p className="font-semibold text-ink">
          Письмо попадёт напрямую руководителю.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Если вопрос не удалось решить с менеджером —{" "}
          <strong className="font-semibold text-ink">опишите ситуацию</strong> и
          оставьте контакты. Мы разберёмся и вернёмся с ответом в течение одного
          рабочего дня.
        </p>
      </>
    ),
    messageLabel: "Ваше сообщение",
    messagePlaceholder:
      "Опишите ситуацию: что произошло, номер заказа, суть обращения…",
    withOrderNumber: false,
  },
];

/* ------------------------------------------------------------------ */
/* Хелперы                                                            */
/* ------------------------------------------------------------------ */

/**
 * Маска телефона: приводит ввод к виду «+7 (999) 123-45-67».
 * Лишние символы отбрасываются, ведущая 8 заменяется на 7.
 * Полностью очищенное поле остаётся пустым (без навязанного «+7»).
 */
export function formatPhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 0) return "";
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith("7")) digits = `7${digits}`;
  digits = digits.slice(0, MIN_PHONE_DIGITS);

  const rest = digits.slice(1);
  let result = "+7";

  if (rest.length > 0) result += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) result += ")";
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;

  return result;
}

/** Размер файла в человекочитаемом виде. */
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

/** Базовые классы текстовых полей: состояния ошибки и фокуса. */
const inputClass = (hasError: boolean) =>
  cn(
    "w-full rounded-xl border bg-white px-4 py-3 text-sm text-ink outline-none transition-all duration-300 placeholder:text-ink/40",
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
      : "border-line focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15",
  );

/** Обёртка поля: подпись, контрол и сообщение об ошибке. */
function FormField({
  id,
  label,
  icon: Icon,
  error,
  className,
  required = true,
  children,
}: {
  id: string;
  label: string;
  icon: typeof User;
  error?: string;
  className?: string;
  /** Обязательное поле — отображает красную звёздочку и признак `required`. */
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-sm font-medium text-ink/85"
      >
        <Icon className="size-3.5 text-ink/40" aria-hidden="true" />
        {label}
        {required ? (
          <span className="text-red-500" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-ink/40">
            — необязательно
          </span>
        )}
      </label>

      {children}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Зона прикрепления файлов                                           */
/* ------------------------------------------------------------------ */

/**
 * Drag & drop зона + список прикреплённых файлов.
 * Скрытый `<input type="file">` вызывается кнопкой «Выбрать».
 */
function FileDropzone({
  files,
  error,
  onAdd,
  onRemove,
}: {
  files: File[];
  error: string | null;
  onAdd: (list: FileList | null) => void;
  onRemove: (index: number) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    onAdd(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3 transition-colors duration-300",
          isDragging
            ? "border-brand-500 bg-brand-100/60"
            : "border-brand-200 bg-brand-50/40",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-brand-600 shadow-sm">
            {isDragging ? (
              <Upload className="size-4" />
            ) : (
              <Paperclip className="size-4" />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {isDragging ? "Отпустите файл" : "Прикрепить файл"}
            </p>
            <p className="truncate text-xs text-ink/55">
              PDF, DOC, XLS, изображения, архив — до 10 МБ, не более {MAX_FILES}{" "}
              файлов
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="shrink-0 rounded-lg border border-brand-200 bg-white px-3 py-2 text-xs font-semibold text-brand-600 transition-colors duration-200 hover:bg-brand-50"
        >
          Выбрать
        </button>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={FILE_INPUT_ACCEPT}
          className="hidden"
          onChange={(event) => {
            onAdd(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}

      {files.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center gap-3 rounded-xl bg-paper px-3 py-2"
            >
              <FileText
                className="size-4 shrink-0 text-ink/40"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-sm text-ink/85">
                {file.name}
              </span>
              <span className="shrink-0 text-xs text-ink/40">
                {formatFileSize(file.size)}
              </span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                aria-label={`Удалить файл ${file.name}`}
                className="shrink-0 rounded-lg p-1.5 text-ink/40 transition-colors duration-200 hover:bg-white hover:text-red-600"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Модальное окно формы                                               */
/* ------------------------------------------------------------------ */

interface FeedbackModalProps {
  /** Управляет видимостью модального окна. */
  open: boolean;
  onClose: () => void;
}

/** Селектор интерактивных элементов — используется ловушкой фокуса. */
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "textarea:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Модальное окно обратной связи.
 *
 * - две вкладки: «Обратная связь» (вопрос/спецификация менеджеру) и «Письмо руководителю»;
 * - клиентская валидация обязательных полей и маска телефона +7 (999) 123-45-67;
 * - прикрепление файлов drag & drop (до 10 МБ, не более 5 файлов);
 * - доступность: `role="dialog"`, `aria-modal`, Escape, ловушка фокуса,
 *   возврат фокуса на элемент-триггер, блокировка прокрутки фона;
 * - адаптив: полноэкранный sheet на мобильных, центрированное окно на desktop.
 */
export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [activeTab, setActiveTab] = useState<FeedbackTab>("feedback");
  const [values, setValues] = useState<FeedbackFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const tab = TABS.find((item) => item.id === activeTab) ?? TABS[0];
  const isSubmitting = status === "submitting";

  /* ---------------------- выход и сброс ---------------------- */

  const handleClose = useCallback(() => {
    setStatus("idle");
    setErrors({});
    setFiles([]);
    setFileError(null);
    setValues(INITIAL_VALUES);
    setActiveTab("feedback");
    onClose();
  }, [onClose]);

  /* ---------------------- доступность ---------------------- */

  // Запоминаем активный элемент и возвращаем фокус после закрытия.
  useEffect(() => {
    if (open) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      return;
    }
    lastFocusedRef.current?.focus?.();
  }, [open]);

  // Escape, ловушка фокуса и блокировка прокрутки страницы под окном.
  useEffect(() => {
    if (!open) return;

    const getFocusable = () => {
      const panel = panelRef.current;
      if (!panel) return [] as HTMLElement[];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.offsetParent !== null);
    };

    // Стартовый фокус — первое текстовое поле (удобно на мобильных).
    const firstInput = panelRef.current?.querySelector<HTMLElement>(
      'input:not([type="file"]), textarea',
    );
    (firstInput ?? getFocusable()[0] ?? panelRef.current)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }
      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, handleClose]);

  /* ---------------------- поля формы ---------------------- */

  const handleChange = useCallback(
    (field: FieldName) =>
      (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { value } = event.target;
        setValues((current) => ({
          ...current,
          [field]: field === "phone" ? formatPhone(value) : value,
        }));
        // Ошибка поля исчезает, как только пользователь начал его исправлять.
        setErrors((current) => {
          if (!current[field]) return current;
          const next = { ...current };
          delete next[field];
          return next;
        });
      },
    [],
  );

  /* ---------------------- файлы ---------------------- */

  const handleAddFiles = useCallback((list: FileList | null) => {
    if (!list || list.length === 0) return;

    const accepted: File[] = [];
    let error: string | null = null;

    Array.from(list).forEach((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!ACCEPTED_EXTENSIONS.includes(extension)) {
        error = `Формат файла «${file.name}» не поддерживается.`;
      } else if (file.size > MAX_FILE_SIZE) {
        error = `Файл «${file.name}» больше 10 МБ.`;
      } else {
        accepted.push(file);
      }
    });

    if (accepted.length > 0) {
      setFiles((current) => [...current, ...accepted].slice(0, MAX_FILES));
    }
    setFileError(error);
  }, []);

  const handleRemoveFile = useCallback((index: number) => {
    setFiles((current) => current.filter((_, position) => position !== index));
    setFileError(null);
  }, []);

  /* ---------------------- отправка ---------------------- */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Partial<Record<FieldName, string>> = {};
    if (values.name.trim().length < 2)
      nextErrors.name = "Укажите имя — минимум 2 символа.";
    if (values.phone.replace(/\D/g, "").length < MIN_PHONE_DIGITS) {
      nextErrors.phone = "Телефон в формате +7 (999) 123-45-67.";
    }
    if (!EMAIL_PATTERN.test(values.email.trim()))
      nextErrors.email = "Укажите корректный email.";
    if (values.message.trim().length < 10) {
      nextErrors.message = "Опишите вопрос подробнее — минимум 10 символов.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("submitting");

    try {
      // ИНТЕГРАЦИЯ: замените заглушку реальным запросом, например
      // await fetch('/api/feedback', { method: 'POST', body: new FormData(formEl) });
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  /** Кнопка «Отправить ещё» на экране успеха. */
  const handleSendAgain = () => {
    setValues(INITIAL_VALUES);
    setFiles([]);
    setFileError(null);
    setErrors({});
    setStatus("idle");
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      {/* Затемнение: клик по фону закрывает окно. */}
      <button
        type="button"
        aria-label="Закрыть форму обратной связи"
        onClick={handleClose}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/50 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        tabIndex={-1}
        className="relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl outline-none sm:max-h-[90vh] sm:rounded-3xl"
      >
        {/* Шапка окна: переключатель вкладок и кнопка закрытия. */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
          <div
            role="tablist"
            aria-label="Тип обращения"
            className="inline-flex flex-wrap gap-1 rounded-xl bg-surface p-1"
          >
            {TABS.map((item) => {
              const isActive = item.id === activeTab;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`feedback-tab-${item.id}`}
                  aria-selected={isActive}
                  aria-controls="feedback-panel"
                  onClick={() => {
                    setActiveTab(item.id);
                    setErrors({});
                    // С экрана благодарности переключение вкладки возвращает к форме
                    // (введённые данные при этом сохраняются).
                    setStatus("idle");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide transition-all duration-300 sm:text-xs",
                    isActive
                      ? "bg-white text-ink shadow-sm"
                      : "text-ink/55 hover:text-ink/85",
                  )}
                >
                  {item.id === "director" ? (
                    <Building2 className="size-3.5" aria-hidden="true" />
                  ) : null}
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрыть форму обратной связи"
            className="shrink-0 rounded-full p-2 text-ink/40 transition-colors duration-200 hover:bg-surface hover:text-ink/85"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Прокручиваемое содержимое окна. */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
          {status === "success" ? (
            /* ---------------------- Экран успеха ---------------------- */
            <div className="flex flex-col items-center py-6 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-green-50 text-green-600">
                <CircleCheck className="size-8" />
              </span>
              <h2
                id="feedback-title"
                className="mt-4 text-xl font-bold text-ink"
              >
                Спасибо! Обращение отправлено
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/70">
                {activeTab === "director"
                  ? "Письмо передано руководителю — ответим в течение одного рабочего дня на указанные контакты."
                  : "Заявка получена. Менеджер ComTermo свяжется с вами в течение одного рабочего дня."}
              </p>

              <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <button
                  type="button"
                  onClick={handleSendAgain}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition-all duration-300 hover:bg-brand-600 hover:shadow-xl"
                >
                  <RefreshCw className="size-4" />
                  Отправить ещё
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-line px-5 py-3 text-sm font-semibold text-ink/85 transition-colors duration-200 hover:bg-paper"
                >
                  Закрыть
                </button>
              </div>
            </div>
          ) : (
            /* ---------------------- Форма ---------------------- */
            <div
              id="feedback-panel"
              role="tabpanel"
              aria-labelledby={`feedback-tab-${activeTab}`}
            >
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-5"
              >
                <h2 id="feedback-title" className="sr-only">
                  {tab.label}
                </h2>

                {/* Вступительный текст вкладки. */}
                <div>{tab.intro}</div>

                {/* Поля обращения. */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    id="feedback-name"
                    label="Ваше имя"
                    icon={User}
                    error={errors.name}
                  >
                    <input
                      id="feedback-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Иван"
                      value={values.name}
                      onChange={handleChange("name")}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "feedback-name-error" : undefined
                      }
                      className={inputClass(Boolean(errors.name))}
                    />
                  </FormField>

                  <FormField
                    id="feedback-phone"
                    label="Телефон"
                    icon={Phone}
                    error={errors.phone}
                  >
                    <input
                      id="feedback-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      placeholder="+7 (999) 123-45-67"
                      value={values.phone}
                      onChange={handleChange("phone")}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "feedback-phone-error" : undefined
                      }
                      className={inputClass(Boolean(errors.phone))}
                    />
                  </FormField>

                  {/* Номер заказа показывается только во вкладке «Обратная связь». */}
                  <FormField
                    id="feedback-order"
                    label="Номер заказа"
                    icon={Hash}
                    required={false}
                    className={cn(!tab.withOrderNumber && "hidden")}
                  >
                    <input
                      id="feedback-order"
                      name="orderNumber"
                      type="text"
                      placeholder="Например, 10245"
                      value={values.orderNumber}
                      onChange={handleChange("orderNumber")}
                      className={inputClass(false)}
                    />
                  </FormField>

                  <FormField
                    id="feedback-email"
                    label="Email"
                    icon={Mail}
                    error={errors.email}
                  >
                    <input
                      id="feedback-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="ivan@example.ru"
                      value={values.email}
                      onChange={handleChange("email")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "feedback-email-error" : undefined
                      }
                      className={inputClass(Boolean(errors.email))}
                    />
                  </FormField>
                </div>

                {/* Сообщение занимает всю ширину формы. */}
                <FormField
                  id="feedback-message"
                  label={tab.messageLabel}
                  icon={MessageSquare}
                  error={errors.message}
                >
                  <textarea
                    id="feedback-message"
                    name="message"
                    rows={5}
                    required
                    placeholder={tab.messagePlaceholder}
                    value={values.message}
                    onChange={handleChange("message")}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "feedback-message-error" : undefined
                    }
                    className={cn(
                      inputClass(Boolean(errors.message)),
                      "resize-y",
                    )}
                  />
                </FormField>

                <p className="shrink-0 text-xs text-ink/40">
                  <span className="text-red-500">*</span> — поля, обязательные
                  для заполнения
                </p>
                {/* Прикрепление файлов + подсказка об обязательных полях. */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div className="sm:flex-1">
                    <FileDropzone
                      files={files}
                      error={fileError}
                      onAdd={handleAddFiles}
                      onRemove={handleRemoveFile}
                    />
                  </div>
                </div>

                <hr className="border-line" />

                {/* Согласие на обработку персональных данных. */}
                <p className="flex items-start gap-2 text-xs leading-relaxed text-ink/55">
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  <span>
                    Нажимая на кнопку, вы даёте согласие на обработку своих
                    персональных данных и принимаете{" "}
                    <Link
                      to="/privacy"
                      className="font-medium text-brand-600 underline-offset-2 hover:underline"
                    >
                      Политику конфиденциальности
                    </Link>
                    .
                  </span>
                </p>

                {/* Отправка формы. */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-accent-500/30 transition-all duration-300 hover:bg-accent-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Отправляем…
                    </>
                  ) : (
                    <>
                      <Send className="size-4" aria-hidden="true" />
                      Отправить
                    </>
                  )}
                </button>

                {status === "error" ? (
                  <p
                    role="alert"
                    className="text-center text-xs font-medium text-red-600"
                  >
                    Не удалось отправить обращение. Попробуйте ещё раз или
                    позвоните по телефону +7 (495) 643-18-90.
                  </p>
                ) : null}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FeedbackModal;
