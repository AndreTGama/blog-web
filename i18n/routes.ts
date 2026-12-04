export const routes = {
  home: "/",
  login: "/acesso",
  articles: "/artigos",
  article: (slug: string) => ({
    pathname: "/artigos/[slug]" as const,
    params: { slug },
  }),
  dashboard: "/dashboard",
  dashboardCategories: "/dashboard/categories",
  dashboardCategoryCreate: "/dashboard/categories/new",
  dashboardCategoryEdit: (id: string) => ({
    pathname: "/dashboard/categories/[id]/edit" as const,
    params: { id },
  }),
  dashboardPosts: "/dashboard/posts",
  dashboardPostCreate: "/dashboard/posts/new",
  dashboardPostEdit: (id: string) => ({
    pathname: "/dashboard/posts/[id]/edit" as const,
    params: { id },
  }),
} as const;
