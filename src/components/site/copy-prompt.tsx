"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { aiAgentPrompt } from "@/content/site";

/** Shows the customer-service prompt and copies it in one tap. */
export function CopyPrompt() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(aiAgentPrompt);
    } catch {
      // Older browsers: select the text and copy it the old way.
      const ta = document.createElement("textarea");
      ta.value = aiAgentPrompt;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-navy-deep text-white/85 ring-1 ring-navy/20">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-5 py-3" aria-hidden>
          <span className="size-2.5 rounded-full bg-white/25" />
          <span className="size-2.5 rounded-full bg-white/25" />
          <span className="size-2.5 rounded-full bg-sun" />
          <span className="ml-3 text-[12px] font-semibold tracking-[0.16em] text-white/50 uppercase">The prompt</span>
        </div>
        <pre
          tabIndex={0}
          aria-label="The prompt to paste into your AI assistant"
          className="max-h-56 overflow-y-auto px-5 py-4 font-sans text-[13.5px] leading-relaxed whitespace-pre-wrap outline-none focus-visible:ring-2 focus-visible:ring-sun"
        >
          {aiAgentPrompt}
        </pre>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-navy-deep to-transparent" />
      </div>

      <button type="button" onClick={copy} className="btn-gradient group mt-5 w-full justify-center sm:w-auto">
        {copied ? <Check className="size-4" strokeWidth={2.6} aria-hidden /> : <Copy className="size-4" strokeWidth={2.2} aria-hidden />}
        {copied ? "Copied. Paste it into any AI" : "Copy the prompt"}
      </button>
      <p className="sr-only" aria-live="polite">
        {copied ? "Prompt copied to your clipboard." : ""}
      </p>
    </div>
  );
}
