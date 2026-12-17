import { Suspense } from "react";
import type { Metadata } from "next";
import { PawPrint } from "lucide-react";
import { loadLounge } from "@/lib/server/crm-data";
import { AccessScope } from "@/components/crm/access";
import { PageHead } from "@/components/crm/ui";
import { GuestsView } from "./guests-view";

export const metadata: Metadata = { title: "Guests" };
export const instant = false;

export default function GuestsPage({ searchParams }: PageProps<"/crm/guests">) {
  return (
    <>
      <PageHead title="Guests" icon={<PawPrint className="size-4" />} />
      <Suspense fallback={<p className="p-6 text-[13px] text-(--a-muted-2)">Loading guests…</p>}>
        <Guests searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Guests({ searchParams }: { searchParams: PageProps<"/crm/guests">["searchParams"] }) {
  const [data, sp] = await Promise.all([loadLounge(), searchParams]);
  const open = typeof sp.open === "string" ? sp.open : undefined;
  const { full, ...rest } = data;
  return (
    <AccessScope full={full}>
      <GuestsView {...rest} initialOpen={open} />
    </AccessScope>
  );
}
