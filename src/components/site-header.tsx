import { getStreakForUser } from "@/lib/achievements";
import { getCurrentUser } from "@/lib/auth";
import { getEquippedCosmetics } from "@/lib/queries";
import { HeaderNav } from "./header-nav";
import { Logo } from "./logo";

export async function SiteHeader() {
  const sessionUser = await getCurrentUser();
  const equipped = sessionUser ? getEquippedCosmetics(sessionUser.id) : {};
  const streak = sessionUser ? getStreakForUser(sessionUser.id) : null;
  const user = sessionUser
    ? {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        avatar_color: sessionUser.avatar_color,
        points: sessionUser.points,
        frame: equipped.frame?.payload,
        pet: equipped.pet?.payload,
        petName: equipped.pet?.name,
        petVariant: equipped.pet?.variant,
        streak: streak?.current ?? 0,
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
