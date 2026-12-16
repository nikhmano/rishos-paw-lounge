import Image, { type StaticImageData } from "next/image";

/**
 * A faint photo of the lounge behind a whole section. The section carries `on-photo`
 * (cream ground) or `on-photo on-navy` (navy ground): globals.css. Decorative: the photo
 * says nothing the section text doesn't.
 */
export function SectionPhoto({ src, position = "50% 50%" }: { src: StaticImageData; position?: string }) {
  return (
    <div className="section-photo" aria-hidden>
      <Image src={src} alt="" fill placeholder="blur" sizes="100vw" quality={70} className="object-cover" style={{ objectPosition: position }} />
    </div>
  );
}
