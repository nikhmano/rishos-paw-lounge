import { Suspense } from "react";
import type { Metadata } from "next";
import { Users } from "lucide-react";
import { loadLeads } from "@/lib/server/crm-data";
import { PageHead } from "@/components/crm/ui";
import { LeadsView } from "./leads-view";

export const metadata: Metadata = { title: { absolute: "Leads | Risho's Paw Lounge" } };
export const instant = false;

export default function LeadsPage() {
  return (
    <>
      <PageHead title="Leads" icon={<Users className="size-4" />} />
      <Suspense fallback={<p className="p-6 text-[13px] text-(--a-muted-2)">Loading leads…</p>}>
        <Leads />
      </Suspense>
    </>
  );
}

async function Leads() {
  const { leads, now } = await loadLeads();
  return <LeadsView leads={leads} now={now} target={Number(process.env.MONTHLY_LEAD_TARGET ?? 45)} />;
}
