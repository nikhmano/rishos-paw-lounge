import { Suspense } from "react";
import type { Metadata } from "next";
import { Sun } from "lucide-react";
import { loadLounge } from "@/lib/server/crm-data";
import { AccessScope } from "@/components/crm/access";
import { PageHead } from "@/components/crm/ui";
import { TodayBoard } from "./today-board";

export const metadata: Metadata = { title: "Today in the Lounge" };
export const instant = false;

export default function LoungePage() {
  return (
    <>
      <PageHead title="Today in the Lounge" icon={<Sun className="size-4" />} />
      <Suspense fallback={<p className="p-6 text-[13px] text-(--a-muted-2)">Loading the Lounge…</p>}>
        <Today />
      </Suspense>
    </>
  );
}

async function Today() {
  const { full, ...data } = await loadLounge();
  return (
    <AccessScope full={full}>
      <TodayBoard {...data} />
    </AccessScope>
  );
}
