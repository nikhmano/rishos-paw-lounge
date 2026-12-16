import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type Breed, TILE_TINTS, breedHref, breedPhotos, speciesLabel } from "@/content/breeds";

/** One breed: a tinted tile the studio photo melts into, its name, and two facts. */
export function BreedCard({ breed, index }: { breed: Breed; index: number }) {
  const tint = TILE_TINTS[index % TILE_TINTS.length];
  return (
    <Link
      href={breedHref(breed)}
      className="group flex h-full flex-col overflow-hidden rounded-[24px] bg-white ring-1 ring-navy/10 shadow-[0_18px_40px_-30px_rgb(18_28_74/0.55)] transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.2,1)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun"
    >
      <div className="relative aspect-[4/4] overflow-hidden sm:aspect-[4/5]" style={{ backgroundColor: tint }}>
        <Image
          src={breedPhotos[breed.slug]}
          alt={breed.photoAlt}
          fill
          placeholder="blur"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover object-top mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.2,1)] group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-navy-deep uppercase backdrop-blur-sm">
          {speciesLabel[breed.species].singular}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-display text-[19px] leading-tight font-medium text-navy-deep sm:text-[22px]">{breed.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-snug text-muted-ink sm:text-[14.5px]">{breed.tagline}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-[12.5px] font-medium text-navy/60 sm:text-[13px]">
            {breed.size} · {breed.lifespan}
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy text-white transition-colors group-hover:bg-sun group-hover:text-navy-deep">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
