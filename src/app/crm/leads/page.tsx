import { Suspense } from "react";
import type { Metadata } from "next";
import { Users } from "lucide-react";
import { loadLeads } from "@/lib/server/crm-data";
import { PageHead } from "@/components/crm/ui";
import { LeadsView } from "./leads-view";
import { AddLead } from "./add-lead";

export const metadata: Metadata = {
  title: { absolute: "Leads | Risho's Paw Lounge" },
};
export const instant = false;

export default function LeadsPage({ searchParams }: PageProps<"/crm/leads">) {
  return (
    <>
      <PageHead title="Leads" icon={<Users className="size-4" />}>
        <AddLead />
      </PageHead>
      <Suspense
        fallback={
          <p className="p-6 text-[13px] text-(--a-muted-2)">Loading leads…</p>
        }
      >
        <Leads searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Leads({
  searchParams,
}: {
  searchParams: PageProps<"/crm/leads">["searchParams"];
}) {
  const [{ leads, now }, sp] = await Promise.all([loadLeads(), searchParams]);
  const open = typeof sp.open === "string" ? sp.open : undefined;
  return <LeadsView leads={leads} now={now} initialOpen={open} />;
}
