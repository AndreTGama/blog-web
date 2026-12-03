import HeaderHero from "@/components/headers/header-hero";
import { routes } from "@/i18n/routes";
import type { HeaderContentProps } from "@/types/Headers";
import { useTranslations } from "next-intl";

export default function HeaderMain({
  eyebrow,
  title,
  description,
  action,
}: HeaderContentProps) {
  const t = useTranslations("home");

  return (
    <HeaderHero
      eyebrow={eyebrow ?? t("eyebrow")}
      title={title ?? t("title")}
      description={description ?? t("description")}
      backgroundImage="/img/background.png"
      headerClassName="min-h-screen pt-18"
      action={action ?? { label: t("action"), href: routes.articles }}
    />
  );
}
