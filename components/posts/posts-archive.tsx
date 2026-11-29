"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import CategoriesFilter from "@/components/filters/categories";
import PostsList from "@/components/posts/posts-list";
import HeaderArticle from "@/components/headers/header-article";

export default function PostsArchive() {
  const t = useTranslations("archive");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  function toggleCategory(categoryId: string) {
    setSelectedCategories((selected) =>
      selected.includes(categoryId)
        ? selected.filter((id) => id !== categoryId)
        : [...selected, categoryId],
    );
    setPage(1);
  }

  function clearCategories() {
    setSelectedCategories([]);
    setPage(1);
  }

  return (
    <>
      <HeaderArticle />
      <main
        id="conteudos"
        className="posts-background-glow min-h-screen w-full pb-14 pt-14 lg:pb-20 lg:pt-20"
      >
        <div className="mx-auto w-full max-w-[1140px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
            <CategoriesFilter
              selectedCategories={selectedCategories}
              onToggleCategory={toggleCategory}
              onClearCategories={clearCategories}
            />
            <PostsList
              selectedCategories={selectedCategories}
              onToggleCategory={toggleCategory}
              page={page}
              onPageChange={setPage}
              heading={t("heading")}
              itemsPerPage={15}
            />
          </div>
        </div>
      </main>
    </>
  );
}
