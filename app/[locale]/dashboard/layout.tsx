import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import DashboardShell from "@/components/dashboard/dashboard-shell";
import { requireDashboardSession } from "@/lib/auth/server-session";

export const instant = false;

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const t = await getTranslations("dashboard");
  const { locale } = await params;

  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-background text-foreground">
          <p className="text-foreground/70">{t("loading")}</p>
        </main>
      }
    >
      <ProtectedDashboard locale={locale}>{children}</ProtectedDashboard>
    </Suspense>
  );
}

async function ProtectedDashboard({
  locale,
  children,
}: {
  locale: string;
  children: React.ReactNode;
}) {
  await requireDashboardSession(locale);
  return <DashboardShell>{children}</DashboardShell>;
}
