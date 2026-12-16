import Image, { type StaticImageData } from "next/image";

/**
 * A dimmed photo of the lounge behind a whole section, like the hero. The section itself
 * carries `on-photo` (dark ground, white text: globals.css) and `data-tone="dark"` (so the
 * island header turns light). Decorative: the photo says nothing the section text doesn't.
 */
export function SectionPhoto({ src, position = "50% 50%" }: { src: StaticImageData; position?: string }) {
  return (
    <div className="section-photo" aria-hidden>
      <Image src={src} alt="" fill placeholder="blur" sizes="100vw" quality={70} className="object-cover" style={{ objectPosition: position }} />
    </div>
  );
}
