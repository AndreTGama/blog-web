"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/i18n/routes";

import PostCard from "@/components/cards/post-card";
import { CategoryProps } from "@/types/Category";
import { PostProps, PostsListProps } from "@/types/Post";

import PostsNotFound from "./post-not-found";
import PostsPagination from "./posts-pagination";
import { getPostsIndexQueryKey, usePostsIndex } from "@/lib/api/generated";
import type { PostsIndexParams } from "@/lib/api/generated/models/postsIndexParams";
import { isRecord } from "@/lib/utils/is-record";
import { readItems } from "@/lib/utils/read-items";

const CONTENT_LIMIT = 12;

type PublicPostsIndexParams = PostsIndexParams & {
  "filters[status]": "published";
  "filters[category_ids]"?: string;
};

function parseCategory(item: unknown): CategoryProps | null {
  if (
    !isRecord(item) ||
    typeof item.id !== "string" ||
    typeof item.name !== "string" ||
    typeof item.slug !== "string"
  ) {
    return null;
  }

  return { id: item.id, name: item.name, slug: item.slug };
}

function parsePost(item: unknown): PostProps | null {
  if (
    !isRecord(item) ||
    typeof item.id !== "string" ||
    (item.locale !== "pt" && item.locale !== "en") ||
    typeof item.translation_group_id !== "string" ||
    typeof item.title !== "string" ||
    typeof item.slug !== "string" ||
    typeof item.excerpt !== "string" ||
    typeof item.status !== "string" ||
    typeof item.views !== "number" ||
    (item.cover_image !== null && typeof item.cover_image !== "string") ||
    (item.published_at !== null && typeof item.published_at !== "string")
  ) {
    return null;
  }

  let categories: CategoryProps[] | undefined;
  if (item.categories !== undefined) {
    categories = readItems(item.categories, parseCategory) ?? undefined;
    if (categories === undefined) return null;
  }

  let translations: PostProps["translations"];
  if (item.translations !== undefined) {
    if (!Array.isArray(item.translations)) return null;
    translations = [];
    for (const translation of item.translations) {
      if (
        !isRecord(translation) ||
        (translation.locale !== "pt" && translation.locale !== "en") ||
        typeof translation.slug !== "string"
      ) {
        return null;
      }
      translations.push({
        locale: translation.locale,
        slug: translation.slug,
      });
    }
  }

  return {
    id: item.id,
    locale: item.locale,
    translation_group_id: item.translation_group_id,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    status: item.status,
    views: item.views,
    cover_image: item.cover_image,
    published_at: item.published_at,
    categories,
    translations,
  };
}

export default function PostsList({
  selectedCategories,
  onToggleCategory,
  page,
  onPageChange,
  heading,
  itemsPerPage = CONTENT_LIMIT,
  maxItems,
  showAllLink = false,
  showSearch = true,
}: PostsListProps) {
  const locale = useLocale();
  const t = useTranslations("posts");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const requestLimit = maxItems ?? itemsPerPage;
  const requestPage = maxItems === undefined ? page : 1;
  const postsParams: PublicPostsIndexParams = {
    limit: requestLimit,
    page: requestPage,
    order_by: "created_at" as const,
    order_direction: "desc" as const,
    "filters[locale]": locale,
    "filters[status]": "published",
    ...(selectedCategories.length > 0
      ? { "filters[category_ids]": selectedCategories.join(",") }
      : {}),
    ...(search.length > 0 ? { "filters[search]": search } : {}),
  };

  const postsQuery = usePostsIndex(postsParams, {
    query: {
      queryKey: [...getPostsIndexQueryKey(postsParams), "public"],
      retry: false,
    },
  });

  const postPayload =
    postsQuery.data?.status === 200 ? postsQuery.data.data.data : null;
  const posts =
    postPayload === null ? null : readItems(postPayload.items, parsePost);
  const serverCurrentPage = Number(postPayload?.pagination.current_page ?? page);
  const serverPageCount = Number(postPayload?.pagination.last_page ?? 1);
  const articleCount = Number(postPayload?.pagination.total ?? 0);
  const displayedArticleCount =
    maxItems === undefined ? articleCount : Math.min(articleCount, maxItems);
  const pageCount =
    maxItems === undefined
      ? serverPageCount
      : Math.max(1, Math.ceil(displayedArticleCount / itemsPerPage));
  const paginationIsValid =
    Number.isSafeInteger(serverCurrentPage) &&
    serverCurrentPage >= 1 &&
    Number.isSafeInteger(serverPageCount) &&
    serverPageCount >= 1 &&
    Number.isSafeInteger(articleCount) &&
    articleCount >= 0;
  const currentPage = Math.min(
    maxItems === undefined ? serverCurrentPage : page,
    pageCount,
  );
  const allPosts = posts ?? [];
  const pagePosts =
    maxItems === undefined
      ? allPosts
      : allPosts.slice(
          (currentPage - 1) * itemsPerPage,
          currentPage * itemsPerPage,
        );

  const postsError =
    postsQuery.isError ||
    (postsQuery.data !== undefined && postsQuery.data.status !== 200) ||
    (postPayload !== null && (posts === null || !paginationIsValid));

  useEffect(() => {
    if (!postsQuery.isPending && !postsError && page > pageCount) {
      onPageChange(pageCount);
    }
  }, [onPageChange, page, pageCount, postsError, postsQuery.isPending]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
    onPageChange(1);
  }

  return (
    <section aria-labelledby="content-heading" className="min-w-0">
      <div
        className={
          showAllLink
            ? "flex items-center justify-between gap-4 pb-2 sm:pb-3"
            : "flex flex-wrap items-end justify-between gap-4 border-b border-foreground/10 pb-5"
        }
      >
        <div>
          {!showAllLink && (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-foreground/50">
              {t("library")}
            </p>
          )}
          <h2
            id="content-heading"
            className={
              showAllLink
                ? "text-3xl font-bold tracking-tight"
                : "mt-2 text-2xl font-semibold"
            }
          >
            {selectedCategories.length > 0
              ? t("selectedCategories", { count: selectedCategories.length })
              : heading ?? t("recent")}
          </h2>
          {showAllLink && (
            <Link
              href={routes.articles}
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-foreground/55 transition-colors hover:text-foreground"
            >
              {t("viewAll")}
              <span aria-hidden="true">&gt;</span>
            </Link>
          )}
        </div>
        {!showAllLink && !postsError && !postsQuery.isPending && (
          <p className="text-sm text-foreground/55">
            {t("articleCount", { count: displayedArticleCount })}
          </p>
        )}
      </div>

      {showSearch && (
        <form
          onSubmit={handleSearch}
          className="mt-6 flex w-full max-w-2xl flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="posts-search" className="sr-only">
            {t("searchLabel")}
          </label>
          <input
            id="posts-search"
            type="search"
            maxLength={255}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("searchPlaceholder")}
            className="min-w-0 flex-1 rounded-xl border border-foreground/15 bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-foreground/45 focus:border-foreground/40"
          />
          <button
            type="submit"
            className="rounded-xl border border-foreground/15 px-5 py-3 text-sm font-medium transition-colors hover:bg-foreground/5"
          >
            {t("searchButton")}
          </button>
        </form>
      )}

      {postsQuery.isPending && (
        <div className="grid gap-5 pt-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl bg-foreground/[0.06]"
            />
          ))}
        </div>
      )}

      {postsError && (
        <div className="pt-6">
          <PostsNotFound onRetry={() => void postsQuery.refetch()} />
        </div>
      )}

      {!postsQuery.isPending && !postsError && pagePosts.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-foreground/20 px-6 py-16 text-center">
          <p className="font-medium">{t("emptyTitle")}</p>
          <p className="mt-2 text-sm text-foreground/60">
            {t("emptyDescription")}
          </p>
        </div>
      )}

      {!postsQuery.isPending && !postsError && pagePosts.length > 0 && (
        <div className="grid gap-5 pt-6 sm:grid-cols-2 xl:grid-cols-3">
          {pagePosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              selectedCategories={selectedCategories}
              onToggleCategory={onToggleCategory}
            />
          ))}
        </div>
      )}

      {!showAllLink && !postsQuery.isPending && !postsError && (
        <PostsPagination
          currentPage={currentPage}
          pageCount={pageCount}
          onPageChange={onPageChange}
        />
      )}
      {showAllLink && !postsQuery.isPending && !postsError && (
        <PostsPagination
          currentPage={currentPage}
          pageCount={pageCount}
          onPageChange={onPageChange}
          variant="arrows"
        />
      )}
    </section>
  );
}
