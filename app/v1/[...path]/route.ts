import { cookies } from "next/headers";
import { getServerApiUrl } from "@/lib/api/server-url";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
} from "@/lib/auth/session-config";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host");
    const host = forwardedHost ?? request.headers.get("host");
    const forwardedProtocol = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      .trim();
    if (!host) return false;

    const expectedOrigin = new URL(requestUrl.origin);
    expectedOrigin.host = host;
    if (forwardedProtocol) {
      expectedOrigin.protocol = `${forwardedProtocol}:`;
    }

    return new URL(origin).origin === expectedOrigin.origin;
  } catch {
    return false;
  }
}

function errorResponse(message: string, status: number) {
  return Response.json(
    { message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

async function handleApiRequest(request: Request, context: RouteContext) {
  const { path } = await context.params;
  const isReadOnly = request.method === "GET" || request.method === "HEAD";
  if (!isReadOnly && !hasSameOrigin(request)) {
    return errorResponse("Invalid request origin.", 403);
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const apiPath = path.map((segment) => encodeURIComponent(segment)).join("/");
  const upstreamUrl = new URL(getServerApiUrl(`/v1/${apiPath}`));
  upstreamUrl.search = new URL(request.url).search;

  const headers = new Headers();
  for (const name of ["accept", "content-type", "accept-language"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const hasBody = !isReadOnly && request.body !== null;
  const body = hasBody ? await request.arrayBuffer() : undefined;
  let upstreamResponse: Response;

  try {
    upstreamResponse = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    if (path[0] === "auth" && path[1] === "logout") {
      cookieStore.delete(SESSION_COOKIE_NAME);
    }
    return errorResponse("The API is temporarily unavailable.", 502);
  }

  if (path[0] === "auth" && path[1] === "login") {
    if (upstreamResponse.status !== 200) {
      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type":
            upstreamResponse.headers.get("content-type") ?? "application/json",
        },
      });
    }

    let payload: unknown;
    try {
      payload = await upstreamResponse.json();
    } catch {
      return errorResponse("The API returned an invalid login response.", 502);
    }

    if (
      !isRecord(payload) ||
      !isRecord(payload.data) ||
      typeof payload.data.access_token !== "string"
    ) {
      return errorResponse("The API returned an invalid login response.", 502);
    }

    const publicData = { ...payload.data };
    delete publicData.access_token;
    cookieStore.set(SESSION_COOKIE_NAME, payload.data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });

    return Response.json(
      { ...payload, data: publicData },
      {
        status: upstreamResponse.status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const isLogout = path[0] === "auth" && path[1] === "logout";
  if (isLogout) cookieStore.delete(SESSION_COOKIE_NAME);
  if (upstreamResponse.status === 401 && accessToken) {
    cookieStore.delete(SESSION_COOKIE_NAME);
  }

  const responseHeaders = new Headers({
    "Cache-Control": "no-store",
  });
  const contentType = upstreamResponse.headers.get("content-type");
  if (contentType) responseHeaders.set("Content-Type", contentType);
  const responseBody =
    request.method === "HEAD" ||
    [204, 205, 304].includes(upstreamResponse.status)
      ? null
      : upstreamResponse.body;

  return new Response(responseBody, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
}

export const GET = handleApiRequest;
export const HEAD = handleApiRequest;
export const POST = handleApiRequest;
export const PUT = handleApiRequest;
export const PATCH = handleApiRequest;
export const DELETE = handleApiRequest;
