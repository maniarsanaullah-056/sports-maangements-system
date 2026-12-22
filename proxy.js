import { NextResponse } from "next/server";
import { localOriginRedirect } from "./lib/local-origin.mjs";

export function proxy(request) {
  const target = localOriginRedirect({
    host: request.headers.get("host"),
    url: request.url,
    method: request.method,
    environment: process.env.NODE_ENV,
  });
  if (!target) return NextResponse.next();
  // Next normalizes its own redirect Location to a relative path in local
  // development. Refresh deliberately keeps the different loopback hostname.
  const link = target.href.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return new Response(request.method === "HEAD" ? null : `<!doctype html><title>Sports Management</title><p><a href="${link}">Open Sports Management on localhost</a></p>`, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Refresh": "0; url=" + target.href,
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
