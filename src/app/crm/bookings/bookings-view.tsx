"use client";

import { useFullAccess } from "@/components/crm/access";

const MONEY = new Set(["amount", "paid", "paidOn"]);
import { useMemo } from "react";
import { Plus } from "lucide-react";
import { DataGrid, type Column } from "@/components/crm/data-grid";
import { PrimaryButton, Tag } from "@/components/crm/ui";
import { useLoungePanels } from "@/components/crm/lounge-forms";
import { PaymentCell, StayActions } from "@/components/crm/guest-panel";
import {
  PET_TYPE,
  STAY_KIND,
  STAY_STATUS,
  fmtDate,
  fmtDateTime,
  rupees,
  stayLength,
  type CareLog,
  type Pet,
  type Stay,
} from "@/components/crm/model";

type Row = Stay & { pet?: Pet };
const ORDER = ["checked_in", "booked", "checked_out", "cancelled"];

export function BookingsView({ pets, stays, logs, now }: { pets: Pet[]; stays: Stay[]; logs: CareLog[]; now: number }) {
  const { openGuest, newBooking, panels } = useLoungePanels({ pets, stays, logs, now });
  const byId = useMemo(() => new Map(pets.map((p) => [p._id, p])), [pets]);
  const rows = useMemo<Row[]>(() => stays.map((s) => ({ ...s, pet: byId.get(s.petId) })), [stays, byId]);

  const full = useFullAccess();
  const columns: Column<Row>[] = [
    {
      id: "guest",
      label: "Guest",
      width: 160,
      value: (s) => s.pet?.name,
      cell: (s) => (
        <span className="flex items-center gap-2">
          <span className="flex size-5 shrink-0 items-center justify-center rounded bg-sun/15 text-[10px] font-bold text-sun uppercase">
            {s.pet?.name.slice(0, 1)}
          </span>
          <span className="truncate">{s.pet?.name ?? "Removed"}</span>
        </span>
      ),
    },
    {
      id: "status",
      label: "Status",
      width: 140,
      type: "enum",
      value: (s) => ORDER.indexOf(s.status),
      text: (s) => STAY_STATUS[s.status].label,
      cell: (s) => <Tag tone={STAY_STATUS[s.status].tone}>{STAY_STATUS[s.status].label}</Tag>,
    },
    { id: "kind", label: "Kind", width: 110, type: "enum", value: (s) => STAY_KIND[s.kind] },
    {
      id: "in",
      label: "Check-in",
      width: 150,
      type: "date",
      value: (s) => s.checkIn,
      text: (s) => fmtDateTime(s.checkIn),
    },
    {
      id: "out",
      label: "Check-out",
      width: 150,
      type: "date",
      value: (s) => s.checkOut,
      text: (s) => fmtDateTime(s.checkOut),
    },
    {
      id: "length",
      label: "Length",
      width: 100,
      type: "number",
      align: "right",
      value: (s) => s.checkOut - s.checkIn,
      text: (s) => stayLength(s),
    },
    { id: "suite", label: "Suite", width: 120, type: "enum", value: (s) => s.suite },
    {
      id: "action",
      label: "Action",
      width: 190,
      value: () => "",
      cell: (s) => (
        <span onMouseDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
          <StayActions stay={s} />
        </span>
      ),
    },
    {
      id: "amount",
      label: "Amount",
      width: 210,
      type: "number",
      value: (s) => s.amount,
      text: (s) => (s.amount !== undefined ? rupees(s.amount) : ""),
      cell: (s) => (
        <span onMouseDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
          <PaymentCell stay={s} />
        </span>
      ),
    },
    {
      id: "paid",
      label: "Payment",
      width: 110,
      type: "enum",
      value: (s) => (s.paidAt ? "Paid" : s.amount !== undefined ? "Unpaid" : "No amount"),
    },
    {
      id: "paidOn",
      label: "Paid on",
      width: 130,
      type: "date",
      value: (s) => s.paidAt,
      text: (s) => fmtDate(s.paidAt),
      hidden: true,
    },
    { id: "type", label: "Type", width: 90, type: "enum", value: (s) => (s.pet ? PET_TYPE[s.pet.type] : "") },
    { id: "parent", label: "Parent", width: 160, value: (s) => s.pet?.parentName },
    { id: "phone", label: "Phone", width: 140, value: (s) => s.pet?.phone },
    { id: "notes", label: "Notes", width: 220, value: (s) => s.notes },
    {
      id: "arrived",
      label: "Arrived",
      width: 150,
      type: "date",
      value: (s) => s.arrivedAt,
      text: (s) => fmtDateTime(s.arrivedAt),
      hidden: true,
    },
    {
      id: "left",
      label: "Left",
      width: 150,
      type: "date",
      value: (s) => s.leftAt,
      text: (s) => fmtDateTime(s.leftAt),
      hidden: true,
    },
  ];

  return (
    <>
      <DataGrid
        rows={rows}
        columns={full ? columns : columns.filter((c) => !MONEY.has(c.id))}
        rowId={(s) => s._id}
        onOpen={(s) => openGuest(s.petId)}
        fileName="bookings"
        empty="No bookings yet."
        toolbar={
          <PrimaryButton onClick={() => newBooking()}>
            <Plus className="size-3.5" /> New booking
          </PrimaryButton>
        }
      />
      {panels}
    </>
  );
}
