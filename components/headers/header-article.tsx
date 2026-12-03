import HeaderHero from "@/components/headers/header-hero";
import type { HeaderContentProps } from "@/types/Headers";
import { useTranslations } from "next-intl";

export default function HeaderArticle({
  eyebrow,
  title,
  description,
  action,
}: HeaderContentProps) {
  const t = useTranslations("archive");

  return (
    <HeaderHero
      eyebrow={eyebrow ?? t("eyebrow")}
      title={title ?? t("title")}
      description={description ?? t("description")}
      backgroundImage="/img/horizontal.png"
      headerClassName="h-[22rem] sm:h-[26rem]"
      contentClassName="pt-18"
      action={action}
    />
  );
}
