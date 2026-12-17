import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarRange } from "lucide-react";
import { loadLounge } from "@/lib/server/crm-data";
import { AccessScope } from "@/components/crm/access";
import { PageHead } from "@/components/crm/ui";
import { BookingsView } from "./bookings-view";

export const metadata: Metadata = { title: "Bookings" };
export const instant = false;

export default function BookingsPage() {
  return (
    <>
      <PageHead title="Bookings" icon={<CalendarRange className="size-4" />} />
      <Suspense fallback={<p className="p-6 text-[13px] text-(--a-muted-2)">Loading bookings…</p>}>
        <Bookings />
      </Suspense>
    </>
  );
}

async function Bookings() {
  const { full, ...data } = await loadLounge();
  return (
    <AccessScope full={full}>
      <BookingsView {...data} />
    </AccessScope>
  );
}
