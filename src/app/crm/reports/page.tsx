import { Suspense } from "react";
import type { Metadata } from "next";
import { ChartColumn } from "lucide-react";
import { loadReports } from "@/lib/server/crm-data";
import { PageHead } from "@/components/crm/ui";
import { ReportsView } from "./reports-view";

export const metadata: Metadata = {
  title: { absolute: "Reporting and analytics | Risho's Paw Lounge" },
};
export const instant = false;

export default function ReportsPage() {
  return (
    <>
      <PageHead
        title="Reporting and analytics"
        icon={<ChartColumn className="size-4" />}
      />
      <Suspense
        fallback={
          <p className="p-6 text-[13px] text-(--a-muted-2)">Loading reports…</p>
        }
      >
        <Reports />
      </Suspense>
    </>
  );
}

async function Reports() {
  const data = await loadReports();
  return <ReportsView {...data} />;
}
