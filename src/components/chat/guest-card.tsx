import Image, { type StaticImageData } from "next/image";
import { stayText, type Answers } from "@/content/kuldeep-flow";
import type { Voice } from "@/content/kuldeep-phrases";

function facts(a: Answers, v: Voice) {
  const kind = a.breed ? v.word(a.breed) : a.petType ? v.say(a.petType === "dog" ? "Dog" : "Cat") : null;
  return {
    pet: a.petName ?? null,
    kind: [kind, a.petWeight && v.word(a.petWeight)].filter(Boolean).join(", ") || null,
    stay: stayText(a, v),
    visit: a.visitDate && a.visitHour !== undefined ? v.visit(a.visitDate, a.visitHour).replace(/ (?=[AP]M$)/, "\u00a0") : null,
  };
}

const visitWord = (booked: boolean, v: Voice) => v.say(booked ? "Visit booked" : "Visit");

/** What Kuldeep knows so far, under a photo of their kind of pet. Only ever shows what has been said. */
export function GuestCard({ answers: a, voice: v, booked, photo }: { answers: Answers; voice: Voice; booked: boolean; photo?: StaticImageData }) {
  const f = facts(a, v);
  const lines = [
    [v.say(a.intent === "daycare" ? "Day care" : "Stay"), f.stay],
    [visitWord(booked, v), f.visit],
    [v.say("Pet parent"), a.parentName],
  ].filter((l): l is [string, string] => !!l[1]);
  return (
    <div className="overflow-hidden rounded-[20px] bg-cream text-navy-deep shadow-[0_30px_60px_-24px_rgb(0_0_0/0.7)]">
      {photo && <Image key={photo.src} src={photo} alt="" sizes="430px" className="desk-turn aspect-[16/10] w-full object-cover object-top" />}
      <div className="p-6">
        <p className="font-display text-[38px] leading-[1.05] font-medium break-words">{f.pet ?? v.say("Your pet")}</p>
        {f.kind && <p className="mt-1 text-[17px] text-muted-ink">{f.kind}</p>}
        {lines.length > 0 && (
          <dl className="mt-5 space-y-3">
            {lines.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[14px] text-muted-ink">{label}</dt>
                <dd className="text-[17px] leading-6 font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}

/** The same on a phone: one line above the conversation. */
export function GuestStrip({ answers, voice: v, booked, photo }: { answers: Answers; voice: Voice; booked: boolean; photo?: StaticImageData }) {
  const f = facts(answers, v);
  const rest = f.visit ? `${visitWord(booked, v)} ${f.visit}` : (f.stay ?? f.kind);
  return (
    <div className="flex items-center gap-3 rounded-xl bg-cream p-1.5 pr-4 text-navy-deep">
      {photo && <Image src={photo} alt="" sizes="48px" className="size-12 shrink-0 rounded-lg object-cover object-top" />}
      <div className="min-w-0 py-0.5 pl-1">
        <p className="truncate font-display text-[18px] leading-6 font-medium">{f.pet ?? v.say("Your pet")}</p>
        {rest && <p className="truncate text-[14px] leading-5 font-medium text-muted-ink">{rest}</p>}
      </div>
    </div>
  );
}
