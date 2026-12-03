"use client";

import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/constants";
import { routes } from "@/i18n/routes";
import { useArticleLanguage } from "@/components/ui/article-language-context";

export default function LanguageSwitcher({
  locale,
  label,
  labels,
}: {
  locale: string;
  label: string;
  labels: Record<Locale, string>;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const { articleSlugs } = useArticleLanguage();
  const isArticlePath = pathname === "/artigos/[slug]";
  const availableLocales = isArticlePath
    ? locales.filter((nextLocale) => articleSlugs?.[nextLocale])
    : locales;
  if (isArticlePath && availableLocales.length < 2) return null;

  return (
    <nav aria-label={label} className="flex items-center gap-1">
      {availableLocales.map((nextLocale) => (
        <button
          key={nextLocale}
          type="button"
          lang={nextLocale}
          aria-current={locale === nextLocale ? "true" : undefined}
          onClick={() => {
            if (isArticlePath) {
              const slug = articleSlugs?.[nextLocale];
              if (!slug) return;

              router.replace(routes.article(slug), {
                locale: nextLocale,
                scroll: false,
              });
              return;
            }

            if (pathname === "/dashboard/categories/[id]/edit") {
              if (!params.id) return;
              router.replace(routes.dashboardCategoryEdit(params.id), {
                locale: nextLocale,
                scroll: false,
              });
              return;
            }

            if (pathname === "/dashboard/posts/[id]/edit") {
              if (!params.id) return;
              router.replace(routes.dashboardPostEdit(params.id), {
                locale: nextLocale,
                scroll: false,
              });
              return;
            }

            router.replace(pathname, {
              locale: nextLocale,
              scroll: false,
            });
          }}
          className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
            locale === nextLocale
              ? "bg-foreground/10 font-semibold text-foreground"
              : "text-foreground/60 hover:text-foreground"
          }`}
        >
          {labels[nextLocale]}
        </button>
      ))}
    </nav>
  );
}
