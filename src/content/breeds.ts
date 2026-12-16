import type { StaticImageData } from "next/image";
import data from "./breeds.json";
import beagle from "@/assets/breeds/beagle.webp";
import germanShepherd from "@/assets/breeds/german-shepherd.webp";
import goldenRetriever from "@/assets/breeds/golden-retriever.webp";
import indianPariah from "@/assets/breeds/indian-pariah.webp";
import labradorRetriever from "@/assets/breeds/labrador-retriever.webp";
import pomeranian from "@/assets/breeds/pomeranian.webp";
import rottweiler from "@/assets/breeds/rottweiler.webp";
import shihTzu from "@/assets/breeds/shih-tzu.webp";
import siberianHusky from "@/assets/breeds/siberian-husky.webp";
import indieCat from "@/assets/breeds/indie-cat.webp";
import persian from "@/assets/breeds/persian.webp";

/**
 * Breed care guides, copied as-is from the client's own Know your pet pages
 * (rishospawlounge.pet/know-your-pet). Edit breeds.json, never inline.
 */

export type Species = "dogs" | "cats";

type VetStage = {
  title: string;
  ages: string;
  frequency?: string;
  focus?: string;
  visits?: { label: string; timing: string; focus: string }[];
};

export type Guide = {
  about: string;
  coat: string;
  traits: { label: string; score: number }[];
  growth: { male: [string, string][]; female: [string, string][] };
  climate: { heat: number; cold: number };
  diet: {
    nutrients: { label: string; range: string; max: number }[];
    kcal: string;
    meal: string;
    avoid: string;
    lookFor: string[];
    homeCooked: { intro: string; steps: string[] };
    foods: { name: string; note: string }[];
  };
  activity: { intro: string; mental: string; physical: string; training: string };
  vet: { stages: VetStage[]; vaccinations: { dose: string; timing: string }[] };
  care: { topic: string; title: string; body: string }[];
  health: {
    conditions: { name: string; description: string; symptoms: string; prevention: string }[];
    outlook: string;
  };
  faq: { q: string; a: string }[];
};

export type Breed = {
  slug: string;
  species: Species;
  name: string;
  tagline: string;
  size: string;
  lifespan: string;
  aliases?: string[];
  photoAlt: string;
  guide: Guide;
};

export const breeds = data as unknown as Breed[];

export const breedPhotos: Record<string, StaticImageData> = {
  beagle,
  "german-shepherd": germanShepherd,
  "golden-retriever": goldenRetriever,
  "indian-pariah": indianPariah,
  "labrador-retriever": labradorRetriever,
  pomeranian,
  rottweiler,
  "shih-tzu": shihTzu,
  "siberian-husky": siberianHusky,
  "indie-cat": indieCat,
  persian,
};

export const speciesLabel: Record<Species, { plural: string; singular: string }> = {
  dogs: { plural: "Dogs", singular: "dog" },
  cats: { plural: "Cats", singular: "cat" },
};

export const growthAges = ["0–4 months", "4–8 months", "8–12 months", "Adult", "Senior"];

export const breedHref = (b: Pick<Breed, "species" | "slug">) => `/know-your-pet/${b.species}/${b.slug}`;

export const findBreed = (species: string, slug: string) =>
  breeds.find((b) => b.species === species && b.slug === slug);

/** Soft brand tints for the photo tiles; the studio photos' white melts into them. */
export const TILE_TINTS = ["#fbe7a6", "#e3e8f7", "#f4ecdc", "#fde0c8"];

export const formatTemp = (c: number) => `${c < 0 ? "−" : ""}${Math.abs(c)}°C`;
