"use client";

import { useState } from "react";
import HeaderMain from "@/components/headers/header-main";
import PostsList from "@/components/posts/posts-list";

export default function PublicHome() {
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderMain />
      <main
        id="conteudos"
        className="posts-background-glow w-full py-14"
      >
        <div className="mx-auto w-full max-w-[1140px] px-5 sm:px-8">
          <PostsList
            selectedCategories={selectedCategories}
            onToggleCategory={toggleCategory}
            page={page}
            onPageChange={setPage}
            showAllLink
            showSearch={false}
            itemsPerPage={3}
            maxItems={12}
          />
        </div>
      </main>
    </div>
  );
}
