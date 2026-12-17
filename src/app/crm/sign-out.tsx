import { LogOut } from "lucide-react";
import { signOut } from "./sign-in/actions";

export function SignOut() {
  return (
    <form action={signOut}>
      <button className="inline-flex h-8 items-center gap-1.5 rounded-md border border-(--a-line) px-3 text-[12.5px] font-medium text-(--a-ink-2) transition-colors hover:bg-(--a-hover) hover:text-(--a-ink)">
        <LogOut className="size-3.5" aria-hidden /> Log out
      </button>
    </form>
  );
}
