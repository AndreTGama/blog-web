import HeaderHero from "@/components/headers/header-hero";
import { routes } from "@/i18n/routes";
import { HeaderMainProps } from "@/types/Headers";
import { useTranslations } from "next-intl";

export default function HeaderMain({
  eyebrow,
  title,
  description,
  action,
}: HeaderMainProps) {
  const t = useTranslations("home");

  return (
    <HeaderHero
      eyebrow={eyebrow ?? t("eyebrow")}
      title={title ?? t("title")}
      description={description ?? t("description")}
      backgroundImage="/img/background.png"
      headerClassName="flex min-h-screen items-center overflow-hidden bg-cover bg-center bg-no-repeat pt-18"
      contentClassName="mx-auto w-full max-w-[1140px] px-5 sm:px-8"
      action={action ?? { label: t("action"), href: routes.articles }}
    />
  );
}
