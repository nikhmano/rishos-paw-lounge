"use client";

import { useMemo } from "react";
import { Plus } from "lucide-react";
import { DataGrid, type Column } from "@/components/crm/data-grid";
import { PrimaryButton, Tag } from "@/components/crm/ui";
import { useLoungePanels } from "@/components/crm/lounge-forms";
import { VaccineTag } from "@/components/crm/guest-panel";
import { PhoneList, SheetOrCards } from "@/components/crm/phone-list";
import {
  PET_TYPE,
  ageFrom,
  fmtDate,
  fmtDateTime,
  vaccineState,
  type CareLog,
  type Pet,
  type Stay,
} from "@/components/crm/model";

type Row = Pet & { live?: Stay; next?: Stay; last?: Stay; visits: number };

const VAX_ORDER = { lapsed: 0, soon: 1, unknown: 2, ok: 3 };
const VAX_TEXT = { lapsed: "Lapsed", soon: "Due soon", unknown: "Not recorded", ok: "Valid" };

export function GuestsView({
  pets,
  stays,
  logs,
  now,
  initialOpen,
}: {
  pets: Pet[];
  stays: Stay[];
  logs: CareLog[];
  now: number;
  initialOpen?: string;
}) {
  const { openGuest, newGuest, panels } = useLoungePanels({ pets, stays, logs, now, initialOpen });

  const rows = useMemo<Row[]>(
    () =>
      pets.map((p) => {
        const mine = stays.filter((s) => s.petId === p._id && s.status !== "cancelled");
        return {
          ...p,
          live: mine.find((s) => s.status === "checked_in"),
          next: mine.filter((s) => s.status === "booked" && s.checkIn >= now - 86_400_000).sort((a, b) => a.checkIn - b.checkIn)[0],
          last: mine.filter((s) => s.status === "checked_out").sort((a, b) => b.checkOut - a.checkOut)[0],
          visits: mine.filter((s) => s.status === "checked_out" || s.status === "checked_in").length,
        };
      }),
    [pets, stays, now],
  );

  const columns: Column<Row>[] = [
    {
      id: "name",
      label: "Guest",
      width: 170,
      value: (p) => p.name,
      cell: (p) => (
        <span className="flex items-center gap-2">
          <span className="flex size-5 shrink-0 items-center justify-center rounded bg-sun/15 text-[10px] font-bold text-sun uppercase">
            {p.name.slice(0, 1)}
          </span>
          <span className="truncate">{p.name}</span>
        </span>
      ),
    },
    {
      id: "where",
      label: "Right now",
      width: 170,
      type: "enum",
      value: (p) => (p.live ? `In the Lounge${p.live.suite ? ` · ${p.live.suite}` : ""}` : p.next ? "Booked" : "At home"),
      cell: (p) =>
        p.live ? (
          <Tag tone="green">In the Lounge{p.live.suite ? ` · ${p.live.suite}` : ""}</Tag>
        ) : p.next ? (
          <Tag tone="navy">Booked</Tag>
        ) : (
          <span className="text-(--a-faint)">At home</span>
        ),
    },
    { id: "type", label: "Type", width: 90, type: "enum", value: (p) => PET_TYPE[p.type] },
    { id: "breed", label: "Breed", width: 150, type: "enum", value: (p) => p.breed },
    { id: "parent", label: "Parent", width: 160, value: (p) => p.parentName },
    { id: "phone", label: "Phone", width: 140, value: (p) => p.phone },
    {
      id: "vax",
      label: "Vaccines",
      width: 150,
      type: "enum",
      value: (p) => VAX_ORDER[vaccineState(p.vaccinatedUntil, now)],
      text: (p) => VAX_TEXT[vaccineState(p.vaccinatedUntil, now)],
      cell: (p) => <VaccineTag until={p.vaccinatedUntil} now={now} />,
    },
    {
      id: "next",
      label: "Next booking",
      width: 150,
      type: "date",
      value: (p) => p.next?.checkIn,
      text: (p) => (p.next ? fmtDateTime(p.next.checkIn) : ""),
    },
    {
      id: "last",
      label: "Last stay",
      width: 130,
      type: "date",
      value: (p) => p.last?.checkOut,
      text: (p) => (p.last ? fmtDate(p.last.checkOut) : ""),
    },
    { id: "visits", label: "Stays", width: 80, type: "number", align: "right", value: (p) => p.visits },
    {
      id: "age",
      label: "Age",
      width: 100,
      type: "number",
      value: (p) => (p.birthDate ? -new Date(p.birthDate).getTime() : undefined),
      text: (p) => ageFrom(p.birthDate, now),
    },
    { id: "sex", label: "Sex", width: 90, type: "enum", value: (p) => (p.sex === "male" ? "Male" : p.sex === "female" ? "Female" : "") },
    { id: "weight", label: "Weight", width: 100, value: (p) => p.weight },
    { id: "medical", label: "Medical", width: 220, value: (p) => p.medical },
    { id: "behaviour", label: "Behaviour", width: 220, value: (p) => p.behaviour },
    { id: "diet", label: "Food", width: 200, value: (p) => p.diet, hidden: true },
    { id: "email", label: "Email", width: 200, value: (p) => p.email, hidden: true },
    { id: "notes", label: "Notes", width: 220, value: (p) => p.notes, hidden: true },
    {
      id: "added",
      label: "Added",
      width: 130,
      type: "date",
      value: (p) => p._creationTime,
      text: (p) => fmtDate(p._creationTime),
      hidden: true,
    },
  ];

  const cards = (
    <PhoneList
      rows={rows}
      rowId={(p) => p._id}
      onOpen={(p) => openGuest(p._id)}
      placeholder="Search guests, parents, phones"
      search={(p) => [p.name, p.breed, p.parentName, p.phone].filter(Boolean).join(" ")}
      empty="No guests yet."
      chips={[
        { id: "all", label: "All", test: () => true },
        { id: "in", label: "In the Lounge", test: (p) => Boolean(p.live) },
        { id: "booked", label: "Booked", test: (p) => !p.live && Boolean(p.next) },
        { id: "vax", label: "Vaccines due", test: (p) => ["lapsed", "soon"].includes(vaccineState(p.vaccinatedUntil, now)) },
      ]}
      action={
        <PrimaryButton onClick={newGuest} className="h-11 w-11 justify-center rounded-xl px-0" aria-label="New guest">
          <Plus className="size-5" />
        </PrimaryButton>
      }
      card={(p) => (
        <div className="flex items-start gap-3">
          <span className="flex size-10 text-[15px] shrink-0 items-center justify-center rounded-xl bg-sun/15 font-bold text-sun uppercase">{p.name.slice(0, 1)}</span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2">
              <span className="truncate text-[16px] font-semibold">{p.name}</span>
              {p.live && <Tag tone="green">In{p.live.suite ? ` · ${p.live.suite}` : ""}</Tag>}
              {!p.live && p.next && <Tag tone="navy">Booked</Tag>}
            </p>
            <p className="mt-0.5 truncate text-[13px] text-(--a-muted-2)">
              {[p.breed || PET_TYPE[p.type], p.parentName].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12.5px] text-(--a-muted)">
              <VaccineTag until={p.vaccinatedUntil} now={now} />
              {p.next && !p.live && <span>Next: {fmtDateTime(p.next.checkIn)}</span>}
            </div>
          </div>
        </div>
      )}
    />
  );

  return (
    <>
      <SheetOrCards
        cards={cards}
        sheet={
      <DataGrid
        rows={rows}
        columns={columns}
        rowId={(p) => p._id}
        onOpen={(p) => openGuest(p._id)}
        fileName="guests"
        empty="No guests yet. Add one, or open a lead and add it to the Lounge."
        toolbar={
          <PrimaryButton onClick={newGuest}>
            <Plus className="size-3.5" /> New guest
          </PrimaryButton>
        }
      />
        }
      />
      {panels}
    </>
  );
}
