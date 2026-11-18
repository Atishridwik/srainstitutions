import { secureProxy } from "@sra/platform/proxy";
import type { NextRequest } from "next/server";
export function proxy(request: NextRequest) {
  return secureProxy(request, true);
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|images|fonts|favicon.ico).*)"],
};
