"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/i18n/routes";

import { PostCardProps } from "@/types/Post";

import { formatDate } from "@/lib/utils/format";

export default function PostCard({
  post,
  selectedCategories,
  onToggleCategory,
}: PostCardProps) {
  const locale = useLocale();
  const t = useTranslations("posts");

  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-foreground/[0.025] shadow-xl transition-colors hover:bg-foreground/[0.05] hover:shadow-xl/20">
      <Link
        href={routes.article(post.slug)}
        aria-label={post.title}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
      >
        <span className="sr-only">{post.title}</span>
      </Link>

      <div className="relative aspect-[16/9] overflow-hidden bg-foreground/[0.07]">
        {post.cover_image ? (
          <Image
            src={post.cover_image}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-3xl text-foreground/25">
            {"</>"}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          {post.categories?.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={selectedCategories.includes(category.id)}
              onClick={() => onToggleCategory(category.id)}
              className="relative z-20 rounded-full border border-foreground/10 px-2.5 py-1 text-xs text-foreground/65 transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              {category.name}
            </button>
          ))}
        </div>
        <div className="flex flex-1 flex-col text-sm font-medium text-foreground/75 transition-colors group-hover:text-foreground">
          <h3 className="mt-4 text-lg font-semibold leading-snug tracking-tight">
            <span className="transition-colors group-hover:text-foreground/70">
              {post.title}
            </span>
          </h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-foreground/65">
            {post.excerpt}
          </p>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-foreground/10 pt-4 text-xs text-foreground/50">
            <span>
              {formatDate(post.published_at, locale === "pt" ? "pt-BR" : "en-US")}
              {post.published_at ? " · " : ""}
              {t("views", { count: post.views })}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
