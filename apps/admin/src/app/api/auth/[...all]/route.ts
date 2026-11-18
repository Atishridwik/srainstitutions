import { getAuth } from "@sra/platform/auth";
import {convexEnabled,remoteAuth} from "@sra/platform/convex";
import { errorResponse, audit } from "@sra/platform/service";
import { getDb } from "@sra/platform/db";
function authRequest(request:Request){const url=new URL(request.url);if(url.pathname.startsWith('/sra-admin-area/')){url.pathname=url.pathname.slice('/sra-admin-area'.length);return new Request(url,request)}return request;}
export async function GET(request: Request) {
  try {
    if(convexEnabled()) return await remoteAuth().handler.GET(authRequest(request));
    if (new URL(request.url).pathname.startsWith("/api/auth/admin/"))
      return new Response(null, { status: 404 });
    return await getAuth().handler(request);
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(request: Request) {
  try {
    if(convexEnabled()) return await remoteAuth().handler.POST(authRequest(request));
    const path = new URL(request.url).pathname;
    if (path.startsWith("/api/auth/admin/"))
      return new Response(null, { status: 404 });
    const auth = getAuth();
    const previous = path.endsWith("/sign-out")
      ? await auth.api.getSession({ headers: request.headers })
      : null;
    const response = await auth.handler(request);
    if (response.ok && previous)
      await audit(getDb(), previous.user.id, "logout", "authentication");
    if (
      path.endsWith("/sign-in/email") ||
      path.endsWith("/two-factor/verify-totp")
    ) {
      const result = await response
        .clone()
        .json()
        .catch(() => ({}));
      if (response.ok && result.user?.id)
        await audit(getDb(), result.user.id, "login", "authentication");
      else if (!response.ok)
        await audit(getDb(), "anonymous", "failed login", "authentication");
    }
    return response;
  } catch (e) {
    return errorResponse(e);
  }
}
