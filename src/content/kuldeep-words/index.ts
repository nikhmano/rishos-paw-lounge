import "server-only";
import type { Words } from "@/content/kuldeep-phrases";
import hi from "./hi.json";
import hiLatn from "./hi-Latn.json";
import kn from "./kn.json";
import knLatn from "./kn-Latn.json";
import ml from "./ml.json";
import ta from "./ta.json";
import te from "./te.json";

/** The languages Kuldeep's visitors are likeliest to type in, kept here so they are instant and can be corrected by hand. */
export const stored: Record<string, Words | undefined> = { hi, "hi-Latn": hiLatn, kn, "kn-Latn": knLatn, ml, ta, te };
