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

/** What the team has written down, shown once it is saved. */
export function GuestCard({ answers: a, voice: v, booked }: { answers: Answers; voice: Voice; booked: boolean }) {
  const f = facts(a, v);
  const lines = [
    [v.say(a.intent === "daycare" ? "Day care" : "Stay"), f.stay],
    [visitWord(booked, v), f.visit],
    [v.say("Pet parent"), a.parentName],
  ].filter((l): l is [string, string] => !!l[1]);
  return (
    <div className="desk-turn mb-5 max-w-[400px] rounded-[20px] bg-cream text-navy-deep">
      <div className="p-5">
        <p className="font-display text-[28px] leading-[1.05] font-medium break-words">{f.pet ?? v.say("Your pet")}</p>
        {f.kind && <p className="mt-1 text-[17px] text-muted-ink">{f.kind}</p>}
        {lines.length > 0 && (
          <dl className="mt-4 space-y-2.5">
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
