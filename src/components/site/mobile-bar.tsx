"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/content/site";
import { cn } from "@/lib/utils";

/** Phone-only action bar: appears after the hero, steps aside while the form (or the chat's section) is on screen. */
export function MobileBar() {
  const [show, setShow] = useState(false);
  const pathname = usePathname();
  const formHere = pathname === "/free-visit";

  useEffect(() => {
    const hero = document.getElementById("top");
    const book = document.getElementById("book");
    let pastHero = false;
    let atForm = false;
    const update = () => setShow(pastHero && !atForm);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) pastHero = !e.isIntersecting;
        if (e.target === book) atForm = e.isIntersecting;
      }
      update();
    });
    if (hero) io.observe(hero);
    if (book) io.observe(book);
    return () => io.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 md:hidden",
        show ? "translate-y-0" : "translate-y-full",
      )}
    >
      {pathname === "/" ? (
        <a href="#book" data-ask="menu" tabIndex={show ? 0 : -1} className="btn btn-sun w-full">
          <MessageCircle className="size-[18px]" aria-hidden />
          Chat with Kuldeep
        </a>
      ) : (
        <div className="flex gap-2">
          <a href={formHere ? "#book" : "/#book"} tabIndex={show ? 0 : -1} className="btn btn-sun flex-1">
            Book a free visit
          </a>
          <a
            href={whatsappLink("Hi! I'd like to know more about boarding at Risho's.")}
            target="_blank"
            rel="noopener"
            tabIndex={show ? 0 : -1}
            aria-label="Message us on WhatsApp"
            className="btn btn-navy w-12 px-0"
          >
            <MessageCircle className="size-5" aria-hidden />
          </a>
        </div>
      )}
    </div>
  );
}
