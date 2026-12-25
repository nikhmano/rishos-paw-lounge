"use client";

import { openChat } from "@/components/chat/open-chat";
import { stepFor } from "@/content/kuldeep-flow";

const { ask, options } = stepFor("intent", {});

/** Kuldeep's first question, set into the page. Tapping an answer carries on at his desk. */
export function ChatStarter() {
  return (
    <div>
      <p className="desk-say">{ask}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {options!.map((o) => (
          <button key={o.label} type="button" className="desk-tap" onClick={() => openChat({ set: o.set, said: o.label })}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
