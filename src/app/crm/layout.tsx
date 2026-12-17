import type { Metadata } from "next";
import { Shell } from "@/components/crm/shell";

export const metadata: Metadata = {
  title: { default: "Risho's Paw Lounge", template: "%s | Risho's Paw Lounge" },
  robots: { index: false, follow: false },
};

/** Every back-office page checks the signed-in team member itself (requireStaff). */
export default function CrmLayout({ children }: LayoutProps<"/crm">) {
  return <Shell>{children}</Shell>;
}
