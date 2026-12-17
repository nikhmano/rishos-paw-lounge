"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { GhostButton, PrimaryButton } from "@/components/crm/ui";
import { useLoungePanels } from "@/components/crm/lounge-forms";
import { LOG_ICON, LogBar, StayActions } from "@/components/crm/guest-panel";
import {
  LOG_KIND,
  PET_TYPE,
  STAY_KIND,
  fmtDate,
  fmtDateTime,
  fmtTime,
  istDayStart,
  vaccineState,
  type CareLog,
  type Pet,
  type Stay,
} from "@/components/crm/model";

const DAY = 86_400_000;

export function TodayBoard({ pets, stays, logs, now }: { pets: Pet[]; stays: Stay[]; logs: CareLog[]; now: number }) {
  const { openGuest, newGuest, newBooking, panels } = useLoungePanels({ pets, stays, logs, now });
  const pet = new Map(pets.map((p) => [p._id, p]));
  const today = istDayStart(now);
  const tomorrow = today + DAY;

  const inHouse = stays.filter((s) => s.status === "checked_in").sort((a, b) => (a.suite ?? "").localeCompare(b.suite ?? "", "en", { numeric: true }));
  const arriving = stays.filter((s) => s.status === "booked" && s.checkIn < tomorrow).sort((a, b) => a.checkIn - b.checkIn);
  const leaving = inHouse.filter((s) => s.checkOut < tomorrow).sort((a, b) => a.checkOut - b.checkOut);
  const upcoming = stays
    .filter((s) => s.status === "booked" && s.checkIn >= tomorrow && s.checkIn < today + 8 * DAY)
    .sort((a, b) => a.checkIn - b.checkIn);
  const todaysLogs = logs.filter((l) => l.at >= today);
  const vaxIssues = [...inHouse, ...arriving].filter((s) => {
    const v = vaccineState(pet.get(s.petId)?.vaccinatedUntil, now);
    return v === "lapsed" || v === "unknown";
  });

  return (
    <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain">
      <div className="grid grid-cols-2 border-b border-(--a-line) @5xl:grid-cols-4">
        <Stat label="In the Lounge now" value={inHouse.length} />
        <Stat label="Arriving today" value={arriving.length} />
        <Stat label="Going home today" value={leaving.length} />
        <Stat label="Care logged today" value={todaysLogs.length} />
      </div>

      <div className="flex flex-wrap items-center gap-2 px-5 pt-4">
        <p className="text-[13px] text-(--a-muted-2)">
          {new Date(now).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" })}
        </p>
        <span className="ml-auto flex gap-2">
          <GhostButton onClick={newGuest}>
            <Plus className="size-3.5" /> New guest
          </GhostButton>
          <PrimaryButton onClick={() => newBooking()}>
            <Plus className="size-3.5" /> New booking
          </PrimaryButton>
        </span>
      </div>

      {vaxIssues.length > 0 && (
        <div className="mx-5 mt-4 flex items-start gap-2.5 rounded-lg border border-(--a-warn-line) bg-(--a-warn-bg) px-3.5 py-2.5 text-[13px] text-(--a-warn-ink)">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            Check vaccine records for{" "}
            {vaxIssues.map((s, i) => (
              <span key={s._id}>
                {i > 0 && ", "}
                <button className="font-semibold underline underline-offset-2" onClick={() => openGuest(s.petId)}>
                  {pet.get(s.petId)?.name}
                </button>
              </span>
            ))}
            . Every guest must be up to date on core vaccines.
          </p>
        </div>
      )}

      <div className="grid gap-5 p-5 @6xl:grid-cols-3">
        <Column title="Arriving today" count={arriving.length} empty="No arrivals left today.">
          {arriving.map((s) => (
            <Row key={s._id} stay={s} pet={pet.get(s.petId)} onOpen={() => openGuest(s.petId)}
              meta={`${s.checkIn < today ? `Was due ${fmtDateTime(s.checkIn)}` : `Due ${fmtTime(s.checkIn)}`}${s.suite ? ` · ${s.suite}` : ""}`}
            />
          ))}
        </Column>
        <Column title="Going home today" count={leaving.length} empty="Nobody is due to leave today.">
          {leaving.map((s) => (
            <Row key={s._id} stay={s} pet={pet.get(s.petId)} onOpen={() => openGuest(s.petId)}
              meta={`${s.checkOut < now ? "Was due" : "Due"} ${fmtTime(s.checkOut)}${s.suite ? ` · ${s.suite}` : ""}`}
            />
          ))}
        </Column>
        <Column title="Next 7 days" count={upcoming.length} empty="No bookings in the next week.">
          {upcoming.map((s) => (
            <Row key={s._id} stay={s} pet={pet.get(s.petId)} onOpen={() => openGuest(s.petId)} hideActions
              meta={`${fmtDate(s.checkIn)} · ${STAY_KIND[s.kind]}${s.suite ? ` · ${s.suite}` : ""}`}
            />
          ))}
        </Column>
      </div>

      <section className="px-5 pb-8">
        <h2 className="mb-3 flex items-center gap-2 text-[14px] font-semibold">
          In the Lounge <span className="rounded bg-(--a-hover) px-1.5 text-[12px] text-(--a-muted) tabular-nums">{inHouse.length}</span>
        </h2>
        {inHouse.length === 0 ? (
          <p className="rounded-lg border border-dashed border-(--a-line) px-5 py-10 text-center text-[13px] text-(--a-faint)">
            No guests checked in. Check someone in from Arriving today or Bookings.
          </p>
        ) : (
          <div className="grid gap-3 @3xl:grid-cols-2 @7xl:grid-cols-3">
            {inHouse.map((s) => {
              const p = pet.get(s.petId);
              if (!p) return null;
              const mine = todaysLogs.filter((l) => l.petId === p._id);
              const counts = Object.keys(LOG_KIND)
                .map((k) => [k, mine.filter((l) => l.kind === k).length] as const)
                .filter(([, n]) => n > 0);
              return (
                <article key={s._id} className="rounded-xl border border-(--a-line) bg-(--a-bg) p-4 transition-shadow hover:shadow-[0_6px_24px_-12px_rgb(0_0_0/0.2)]">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sun/15 text-[14px] font-bold text-sun uppercase">
                      {p.name.slice(0, 1)}
                    </span>
                    <button onClick={() => openGuest(p._id)} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-[14.5px] font-semibold hover:text-navy">{p.name}</p>
                      <p className="truncate text-[12.5px] text-(--a-muted-2)">
                        {[PET_TYPE[p.type], p.breed, s.suite].filter(Boolean).join(" · ")}
                      </p>
                    </button>
                    <StayActions stay={s} />
                  </div>
                  <p className="mt-2.5 text-[12.5px] text-(--a-muted)">
                    {STAY_KIND[s.kind]} · leaves {fmtDateTime(s.checkOut)}
                  </p>
                  {(p.medical || p.behaviour || p.diet) && (
                    <ul className="mt-2 space-y-0.5 text-[12.5px] text-(--a-ink-2)">
                      {p.diet && <li className="truncate"><b className="font-medium">Food:</b> {p.diet}</li>}
                      {p.medical && <li className="truncate"><b className="font-medium">Medical:</b> {p.medical}</li>}
                      {p.behaviour && <li className="truncate"><b className="font-medium">Behaviour:</b> {p.behaviour}</li>}
                    </ul>
                  )}
                  <div className="mt-3 flex min-h-[22px] flex-wrap gap-1.5">
                    {counts.length === 0 ? (
                      <span className="text-[12px] text-(--a-faint)">Nothing logged today</span>
                    ) : (
                      counts.map(([k, n]) => {
                        const Icon = LOG_ICON[k];
                        return (
                          <span key={k} className="inline-flex h-[22px] items-center gap-1 rounded-md bg-(--a-active) px-2 text-[12px] font-medium text-(--a-ink-2)">
                            <Icon className="size-3" aria-hidden /> {LOG_KIND[k]}
                            {n > 1 && <span className="text-(--a-muted-2)">×{n}</span>}
                          </span>
                        );
                      })
                    )}
                  </div>
                  <div className="mt-3 border-t border-(--a-line-soft) pt-3">
                    <LogBar pet={p} stay={s} compact />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      {panels}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-r border-(--a-line) px-5 py-3.5 last:border-r-0 @max-5xl:even:border-r-0 @max-5xl:[&:nth-child(-n+2)]:border-b">
      <p className="text-[12px] font-medium text-(--a-muted-2)">{label}</p>
      <p className="mt-0.5 text-[22px] font-semibold tracking-[-0.01em] tabular-nums">{value}</p>
    </div>
  );
}

function Column({ title, count, empty, children }: { title: string; count: number; empty: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-(--a-line) bg-(--a-panel)">
      <h2 className="flex items-center gap-2 border-b border-(--a-line) px-4 py-2.5 text-[13.5px] font-semibold">
        {title}
        <span className="rounded bg-(--a-active) px-1.5 text-[12px] text-(--a-muted) tabular-nums">{count}</span>
      </h2>
      {count === 0 ? <p className="px-4 py-6 text-[13px] text-(--a-faint)">{empty}</p> : <ul className="divide-y divide-(--a-line-soft)">{children}</ul>}
    </section>
  );
}

function Row({ stay, pet, meta, onOpen, hideActions }: { stay: Stay; pet?: Pet; meta: string; onOpen: () => void; hideActions?: boolean }) {
  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <button onClick={onOpen} className="min-w-0 flex-1 text-left">
        <p className="truncate text-[13.5px] font-medium hover:text-navy">{pet?.name ?? "Removed guest"}</p>
        <p className="truncate text-[12px] text-(--a-muted-2)">{meta}</p>
      </button>
      {!hideActions && <StayActions stay={stay} />}
    </li>
  );
}
