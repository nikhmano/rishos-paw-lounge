"use client";

import { createContext, useContext } from "react";

/** True for the two people who see money and the CRM (Kuldeep, Nikhilesh). */
const FullAccess = createContext(false);

export function AccessScope({ full, children }: { full: boolean; children: React.ReactNode }) {
  return <FullAccess.Provider value={full}>{children}</FullAccess.Provider>;
}

export const useFullAccess = () => useContext(FullAccess);

/** The signed-in person's first name, for messages sent in their name. */
const MyName = createContext("");

export function NameScope({ name, children }: { name: string; children: React.ReactNode }) {
  return <MyName.Provider value={name}>{children}</MyName.Provider>;
}

export const useMyName = () => useContext(MyName);

/** How every WhatsApp from the team opens: "Hi, I'm Kuldeep, from Risho's Paw Lounge." */
export const hello = (name: string) => (name ? `Hi, I'm ${name.split(" ")[0]}, from Risho's Paw Lounge.` : "Hi, this is Risho's Paw Lounge.");
