import { NextResponse, type NextRequest } from "next/server";
export function secureProxy(request: NextRequest, admin = false, routing?:{destination:URL;headers:Record<string,string>;index?: boolean;follow?: boolean}) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const csp = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}; style-src 'self' 'nonce-${nonce}'; img-src 'self' data:; font-src 'self'; connect-src 'self'${dev ? " ws:" : ""}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
  const headers = new Headers(request.headers);
  if(routing)for(const[key,value]of Object.entries(routing.headers))headers.set(key,value);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  const response = routing?NextResponse.rewrite(routing.destination,{request:{headers}}):NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  response.headers.set("X-Frame-Options", "DENY");
  if (process.env.HTTPS_VERIFIED === "true")
    response.headers.set("Strict-Transport-Security", "max-age=31536000");
  const isPrivate = admin || request.nextUrl.pathname.startsWith("/api/");
  if (isPrivate || !(routing?.index ?? process.env.INDEXING_ENABLED === "true"))
    response.headers.set("X-Robots-Tag", !isPrivate && routing?.follow ? "noindex, follow" : "noindex, nofollow");
  if (isPrivate)
    response.headers.set("Cache-Control", "private, no-store");
  return response;
}
