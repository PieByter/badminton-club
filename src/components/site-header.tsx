import { getCurrentUser } from "@/lib/auth";
import { HeaderNav } from "./header-nav";
import { Logo } from "./logo";

export async function SiteHeader() {
  const sessionUser = await getCurrentUser();
  const user = sessionUser
    ? {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        avatar_color: sessionUser.avatar_color,
        points: sessionUser.points,
      }
    : null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <HeaderNav user={user} />
      </div>
    </header>
  );
}
