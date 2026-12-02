import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  try {
    const rawHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
    const host = rawHost.split(":")[0].toLowerCase();
    const proto = (request.headers.get("x-forwarded-proto") ?? "").toLowerCase();

    if (host === "mygamingslot.com" || (host === "www.mygamingslot.com" && proto === "http")) {
      const target = new URL(request.nextUrl.pathname + request.nextUrl.search, "https://www.mygamingslot.com");
      return NextResponse.redirect(target, 308);
    }
  } catch {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
