// Kiểm tra nhanh (optimistic) bằng cookie trước khi vào trang.
// Kiểm tra chính thức (DB, trạng thái khoá) vẫn nằm ở src/lib/auth.ts.
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decryptSession } from "@/lib/session";

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const session = await decryptSession(req.cookies.get(SESSION_COOKIE)?.value);

  const needsLogin = pathname.startsWith("/admin") || pathname.startsWith("/tai-khoan");
  if (needsLogin && !session) {
    const url = new URL("/dang-nhap", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/admin") && session?.role !== "admin") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  if ((pathname === "/dang-nhap" || pathname === "/dang-ky") && session) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/tai-khoan/:path*", "/dang-nhap", "/dang-ky"],
};
