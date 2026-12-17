import type { StaticImageData } from "next/image";
import poornima from "@/assets/photos/vet-dr-poornima.webp";
import randhir from "@/assets/photos/randhir-maney.webp";
import kumar from "@/assets/photos/senior-pet-handler.webp";
import suresh from "@/assets/photos/pet-handler-suresh.webp";
import nikhilesh from "@/assets/photos/team-nikhilesh.webp";

/** Who can sign in to the back office. Roles are only those we know; ask before adding one. */
/** `full`: sees earnings, the CRM and booking amounts. Everyone else works in pet management only. */
export type Member = { id: string; name: string; role?: string; photo?: StaticImageData; full?: boolean };

export const TEAM: Member[] = [
  { id: "kuldeep", name: "Kuldeep", full: true },
  { id: "nikhilesh", name: "Nikhilesh", photo: nikhilesh, full: true },
  { id: "poornima", name: "Poornima", role: "Vet", photo: poornima },
  { id: "randhir", name: "Randhir", role: "Behaviourist", photo: randhir },
  { id: "kumar", name: "Kumar", role: "Senior pet handler", photo: kumar },
  { id: "suresh", name: "Suresh", role: "Pet handler", photo: suresh },
];

export const memberById = (id: string) => TEAM.find((m) => m.id === id);
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
