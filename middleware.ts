import { NextRequest, NextResponse } from "next/server";

const SHEPHERD_ROLES = new Set(["PASTOR", "COACH", "STAFF"]);
const LEADER_ROLES = new Set(["LEADER"]);

function isDev(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  return host.includes("localhost") || host.includes("127.0.0.1");
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isShepherdRoute =
    pathname === "/shepherd" || pathname.startsWith("/shepherd/");
  const isLeaderRoute =
    pathname === "/leader" || pathname.startsWith("/leader/");
  const isShepherdApi =
    pathname.startsWith("/api/shepherd/");

  if (!isShepherdRoute && !isLeaderRoute && !isShepherdApi) {
    return NextResponse.next();
  }

  const role = req.cookies.get("tamos_role")?.value;
  const userId = req.cookies.get("tamos_user_id")?.value;

  // ✅ Demo-friendly defaults in local dev:
  // - /shepherd uses a shepherd role
  // - /leader uses a leader role
  if ((!role || !userId) && isDev(req)) {
    const res = NextResponse.next();

    if (isShepherdRoute || isShepherdApi) {
      res.cookies.set("tamos_role", "PASTOR", { path: "/" });
      res.cookies.set("tamos_user_id", "demo-shepherd-id", { path: "/" });
    } else if (isLeaderRoute) {
      res.cookies.set("tamos_role", "LEADER", { path: "/" });
      res.cookies.set("tamos_user_id", "demo-leader-id", { path: "/" });
    }

    return res;
  }

  // Production behavior: require auth cookies
  if (!role || !userId) {
    const url = req.nextUrl.clone();
    url.pathname = "/unauthorized";
    return NextResponse.redirect(url);
  }

  if (isShepherdRoute || isShepherdApi) {
    if (!SHEPHERD_ROLES.has(role) && !LEADER_ROLES.has(role)) {
      const url = req.nextUrl.clone();
      url.pathname = "/unauthorized";
      return NextResponse.redirect(url);
    }
  }

  if (isLeaderRoute) {
    if (!LEADER_ROLES.has(role)) {
      const url = req.nextUrl.clone();
      url.pathname = "/unauthorized";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/shepherd/:path*", "/leader/:path*", "/api/shepherd/:path*"]
};
