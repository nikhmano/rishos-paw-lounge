import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Contact } from "lucide-react";
import { loadAdmin } from "@/lib/server/crm-data";
import { PageHead } from "@/components/crm/ui";
import { TEAM, initialsOf } from "@/components/crm/team";

export const metadata: Metadata = { title: "People" };
export const instant = false;

/** The team: who works at the Lounge, and what is waiting for each of them in To do. */
export default function PeoplePage() {
  return (
    <>
      <PageHead title="People" icon={<Contact className="size-4" />} />
      <Suspense fallback={<p className="p-6 text-[13px] text-(--a-muted-2)">Loading the team…</p>}>
        <People />
      </Suspense>
    </>
  );
}

async function People() {
  const { staff, marks } = await loadAdmin();
  // Open To do items handed to each person.
  const waiting = new Map<string, number>();
  for (const m of marks)
    if (m.title && m.assignedTo && !m.done && !m.deleted) waiting.set(m.assignedTo, (waiting.get(m.assignedTo) ?? 0) + 1);

  return (
    <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain">
      <ul className="mx-auto grid w-full max-w-[960px] gap-2 p-4 @3xl:grid-cols-2 @3xl:p-6">
        {TEAM.map((m, i) => {
          const n = waiting.get(m.id) ?? 0;
          return (
            <li
              key={m.id}
              className="flex items-center gap-3.5 rounded-2xl border border-(--a-line) bg-(--a-panel) p-3.5 motion-safe:animate-[task-in_380ms_cubic-bezier(0.22,1,0.36,1)_both]"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sun/15 text-[15px] font-semibold text-sun">
                {m.photo ? (
                  <Image src={m.photo} alt="" fill sizes="48px" className="object-cover object-top" />
                ) : (
                  initialsOf(m.name)
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[16px] font-semibold">
                  <span className="truncate">{m.name}</span>
                  {m.id === staff.id && (
                    <span className="rounded-full bg-(--a-active) px-2 py-0.5 text-[11px] font-medium text-(--a-ink-2)">You</span>
                  )}
                </p>
                {m.role && <p className="mt-0.5 text-[13px] text-(--a-muted-2)">{m.role}</p>}
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums ${n ? "bg-sun/15 text-sun" : "text-(--a-faint)"}`}
              >
                {n ? `${n} to do` : "Nothing to do"}
              </span>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
