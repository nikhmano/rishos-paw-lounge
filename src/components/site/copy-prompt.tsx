"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { aiAgentPrompt } from "@/content/site";

/** Copies the customer-service prompt in one tap. */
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
      <button type="button" onClick={copy} className="btn-gradient group justify-center">
        {copied ? <Check className="size-4" strokeWidth={2.6} aria-hidden /> : <Copy className="size-4" strokeWidth={2.2} aria-hidden />}
        {copied ? "Copied. Paste it into any AI" : "Copy the prompt"}
      </button>
      <p className="sr-only" aria-live="polite">
        {copied ? "Prompt copied to your clipboard." : ""}
      </p>
    </div>
  );
}
