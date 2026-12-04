import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { defaultLocale } from "@/i18n/constants";
import { routes } from "@/i18n/routes";
import { getServerApiUrl } from "@/lib/api/server-url";
import { SESSION_COOKIE_NAME } from "./session-config";

export async function requireDashboardSession(locale: string) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const loginPath =
    locale === defaultLocale ? routes.login : `/${locale}${routes.login}`;

  if (!accessToken) redirect(loginPath);

  const response = await fetch(getServerApiUrl("/v1/auth/me"), {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  if (response.status === 401) redirect(loginPath);
  if (response.status !== 200) {
    throw new Error(`Unable to validate dashboard session (${response.status}).`);
  }
}
