import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./constants";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  pathnames: {
    "/": "/",
    "/acesso": "/acesso",
    "/dashboard": "/dashboard",
    "/dashboard/categories": "/dashboard/categories",
    "/dashboard/categories/new": "/dashboard/categories/new",
    "/dashboard/categories/[id]/edit": "/dashboard/categories/[id]/edit",
    "/dashboard/posts": "/dashboard/posts",
    "/dashboard/posts/new": "/dashboard/posts/new",
    "/dashboard/posts/[id]/edit": "/dashboard/posts/[id]/edit",
    "/artigos": {
      pt: "/artigos",
      en: "/articles",
    },
    "/artigos/[slug]": {
      pt: "/artigos/[slug]",
      en: "/articles/[slug]",
    },
  },
});
