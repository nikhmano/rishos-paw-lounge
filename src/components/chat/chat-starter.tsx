"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { askKuldeep } from "@/components/chat/open-chat";
import { MAX_CHARS, stepFor } from "@/content/kuldeep-flow";

const { ask } = stepFor("intent", {});

/** Kuldeep's chatbox, set into the page. What they type opens his desk with the answer on its way. */
export function ChatStarter() {
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const send = () => {
    const question = text.trim().replace(/\s+/g, " ");
    if (!question) return box.current?.focus();
    setText("");
    askKuldeep(question);
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <label htmlFor="ask-kuldeep" className="desk-say block">
        {ask}
      </label>
      <div className="desk-form desk-box mt-6">
        <textarea
          ref={box}
          id="ask-kuldeep"
          rows={3}
          dir="auto"
          value={text}
          maxLength={MAX_CHARS}
          enterKeyHint="send"
          placeholder="Type here, in any language"
          className="desk-input"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter also picks a word on Indian language keyboards, so that one doesn't send.
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }}
        />
        <button type="submit" className="btn btn-sun min-h-12 px-7">
          Send
        </button>
      </div>
      <p className="mt-3 text-[14px] text-white/75">
        Answered by AI, which can make mistakes.{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          Privacy
        </Link>
      </p>
    </form>
  );
}
