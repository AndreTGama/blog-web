import { useTranslations } from "next-intl";

type PostsPaginationProps = {
  currentPage: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  variant?: "default" | "arrows";
};

export default function PostsPagination({
  currentPage,
  pageCount,
  onPageChange,
  variant = "default",
}: PostsPaginationProps) {
  const t = useTranslations("pagination");
  const isArrowVariant = variant === "arrows";
  const buttonClassName = isArrowVariant
    ? "flex size-12 items-center justify-center rounded-full border border-foreground/10 bg-background text-lg shadow-sm transition-colors hover:bg-foreground/5 disabled:cursor-not-allowed disabled:opacity-40"
    : "rounded-full border border-foreground/15 px-4 py-2 text-sm transition-colors hover:bg-foreground/5 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav
      aria-label={t("label")}
      className={
        isArrowVariant
          ? "mt-8 flex shrink-0 items-center justify-center gap-3"
          : "mt-8 flex flex-wrap items-center justify-center gap-2"
      }
    >
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        aria-label={isArrowVariant ? t("previous") : undefined}
        className={buttonClassName}
      >
        {isArrowVariant ? (
          <span aria-hidden="true">←</span>
        ) : (
          t("previous")
        )}
      </button>
      {!isArrowVariant && (
        <span className="px-2 text-sm text-foreground/60">
          {t("page", { current: currentPage, total: pageCount })}
        </span>
      )}
      <button
        type="button"
        onClick={() => onPageChange(Math.min(pageCount, currentPage + 1))}
        disabled={currentPage >= pageCount}
        aria-label={isArrowVariant ? t("next") : undefined}
        className={buttonClassName}
      >
        {isArrowVariant ? (
          <span aria-hidden="true">→</span>
        ) : (
          t("next")
        )}
      </button>
    </nav>
  );
}
