"use client";

import { createContext, useContext } from "react";

/** True for the two people who see money and the CRM (Kuldeep, Nikhilesh). */
const FullAccess = createContext(false);

export function AccessScope({ full, children }: { full: boolean; children: React.ReactNode }) {
  return <FullAccess.Provider value={full}>{children}</FullAccess.Provider>;
}

export const useFullAccess = () => useContext(FullAccess);
