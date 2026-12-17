"use client";

import { useRef, useState, useTransition } from "react";
import { Camera, Check, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { submitWelcome } from "@/app/actions/welcome";

type Pet = {
  name: string;
  type: "dog" | "cat" | "other";
  parentName: string;
  breed?: string;
  sex?: "male" | "female";
  birthDate?: string;
  weight?: string;
  vaccinatedUntil?: string;
  diet?: string;
  medical?: string;
  behaviour?: string;
  notes?: string;
  done: boolean;
  photoUrl: string | null;
};

/**
 * Phones take 5-12 MB photos; this sends a sharp 2000px JPEG instead, small enough to upload
 * quickly on mobile data and well above what the profile shows.
 */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
      .getContext("2d")!
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const q of [0.9, 0.82, 0.72]) {
      const blob = await new Promise<Blob | null>((r) =>
        canvas.toBlob(r, "image/jpeg", q),
      );
      if (blob && blob.size < 950_000) return blob;
    }
  } catch {
    // An image the browser can't read here (rare HEIC cases): send it as it is.
  }
  return file;
}

const field =
  "mt-2 w-full rounded-2xl border border-navy/15 bg-white px-4 text-[16px] text-navy-deep outline-none transition-[border-color,box-shadow] placeholder:text-navy/35 focus:border-navy/50 focus:ring-4 focus:ring-sun/30";

export function WelcomeForm({ token, pet }: { token: string; pet: Pet }) {
  const first = pet.parentName.split(" ")[0];
  const [sent, setSent] = useState(false);
  const [editing, setEditing] = useState(!pet.done);
  const [preview, setPreview] = useState<string | null>(pet.photoUrl);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [sex, setSex] = useState<string>(pet.sex ?? "");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const photoBox = useRef<HTMLDivElement>(null);
  const noun = pet.type === "cat" ? "cat" : pet.type === "dog" ? "dog" : "pet";

  const pick = async (file?: File) => {
    if (!file) return;
    setError("");
    setPreview(URL.createObjectURL(file));
    setPhoto(await shrink(file));
  };

  if (sent || (pet.done && !editing))
    return (
      <section className="mx-auto max-w-[680px] px-5 py-14 sm:px-8">
        <span className="flex size-16 items-center justify-center rounded-full bg-[#1f9d55] motion-safe:animate-[paid-pop_520ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
          <Check className="size-8 text-white" strokeWidth={3} />
        </span>
        <h1 className="mt-6 font-display text-[36px] leading-[1.1] font-semibold tracking-[-0.01em]">
          Thank you, {first}
        </h1>
        <p className="mt-3 max-w-[520px] text-[17px] leading-relaxed text-navy/75">
          We have {pet.name}&apos;s details. Our team will read them before{" "}
          {pet.name} arrives, and we will call you if we have any questions.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setEditing(true);
          }}
          className="mt-8 text-[15px] font-semibold text-navy underline decoration-sun decoration-2 underline-offset-[6px]"
        >
          Change something
        </button>
      </section>
    );

  return (
    <form
      className="mx-auto max-w-[680px] px-5 pt-10 pb-20 sm:px-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (!photo && !pet.photoUrl) {
          setError(`Please add a photo of ${pet.name}.`);
          photoBox.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          return;
        }
        const data = new FormData(e.currentTarget);
        data.set("token", token);
        data.set("sex", sex);
        data.delete("photo-pick");
        if (photo) data.set("photo", photo, "photo.jpg");
        setError("");
        start(async () => {
          const r = await submitWelcome(data);
          if (!r.ok) return setError(r.error);
          setSent(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }}
    >
      <p className="text-[13px] font-bold tracking-[0.14em] text-navy/55 uppercase">
        Before {pet.name} arrives
      </p>
      <h1 className="mt-3 font-display text-[38px] leading-[1.05] font-semibold tracking-[-0.015em] sm:text-[46px]">
        Tell us about {pet.name}
      </h1>
      <p className="mt-4 max-w-[520px] text-[17px] leading-relaxed text-navy/75">
        Hello {first}. This takes about three minutes. Everyone who looks after{" "}
        {pet.name} reads it first.
      </p>

      {/* Photo: required */}
      <div ref={photoBox} className="mt-10">
        <h2 className="text-[19px] font-semibold">
          A photo of {pet.name}{" "}
          <span className="text-[14px] font-medium text-navy/50">
            (required)
          </span>
        </h2>
        <p className="mt-1 text-[15px] text-navy/65">
          A clear photo of their face, so the whole team knows them on sight.
        </p>
        <input
          ref={fileRef}
          name="photo-pick"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0])}
          aria-label={`Photo of ${pet.name}`}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className={cn(
            "group mt-4 flex w-full items-center gap-5 rounded-3xl border-2 p-4 text-left transition-[border-color,background-color] duration-200",
            preview
              ? "border-navy/10 bg-white"
              : "border-dashed border-navy/25 bg-white/60 hover:border-navy/50",
            error && !preview && "border-[#c2410c]",
          )}
        >
          <span className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-sun/25 sm:size-32">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- a local preview of the picked file
              <img
                src={preview}
                alt={`${pet.name}`}
                className="size-full object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center text-navy">
                <Camera className="size-9" strokeWidth={1.6} aria-hidden />
              </span>
            )}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-[17px] font-semibold">
              <ImagePlus className="size-5 text-sun-deep" aria-hidden />
              {preview ? "Change photo" : "Add a photo"}
            </span>
            <span className="mt-1 block text-[14px] text-navy/60">
              Take one now or choose from your gallery.
            </span>
          </span>
        </button>
      </div>

      <Group title={`About ${pet.name}`}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Label text="Breed">
            <input
              name="breed"
              defaultValue={pet.breed}
              placeholder={
                noun === "cat" ? "e.g. Persian, Indie" : "e.g. Labrador, Indie"
              }
              className={cn(field, "h-14")}
            />
          </Label>
          <div>
            <span className="text-[15px] font-medium">Sex</span>
            <div className="mt-2 grid h-14 grid-cols-2 gap-1 rounded-2xl border border-navy/15 bg-white p-1">
              {(["male", "female"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sex === s}
                  onClick={() => setSex(sex === s ? "" : s)}
                  className={cn(
                    "rounded-xl text-[15px] font-semibold transition-colors",
                    sex === s
                      ? "bg-navy text-white"
                      : "text-navy/60 hover:text-navy",
                  )}
                >
                  {s === "male" ? "Boy" : "Girl"}
                </button>
              ))}
            </div>
          </div>
          <Label text="Birth date" hint="Roughly is fine">
            <input
              name="birthDate"
              type="date"
              defaultValue={pet.birthDate}
              className={cn(field, "h-14")}
            />
          </Label>
          <Label text="Weight">
            <input
              name="weight"
              defaultValue={pet.weight}
              placeholder="e.g. 24 kg"
              className={cn(field, "h-14")}
            />
          </Label>
        </div>
      </Group>

      <Group title="Health">
        <div className="grid gap-5">
          <Label
            text="Core vaccines valid until"
            hint="The next due date on the vaccination card"
          >
            <input
              name="vaccinatedUntil"
              type="date"
              defaultValue={pet.vaccinatedUntil}
              className={cn(field, "h-14 sm:max-w-[320px]")}
            />
          </Label>
          <Label
            text="Medical needs"
            hint="Conditions, allergies, medicines and doses"
          >
            <textarea
              name="medical"
              defaultValue={pet.medical}
              rows={3}
              placeholder="None"
              className={cn(field, "py-3.5")}
            />
          </Label>
        </div>
      </Group>

      <Group title="Food">
        <Label
          text={`What ${pet.name} eats`}
          hint="What, how much and at what times"
        >
          <textarea
            name="diet"
            defaultValue={pet.diet}
            rows={3}
            placeholder="e.g. Dry food, 1 cup at 8 am and 7 pm"
            className={cn(field, "py-3.5")}
          />
        </Label>
      </Group>

      <Group title="Behaviour">
        <div className="grid gap-5">
          <Label
            text={`How ${pet.name} gets on`}
            hint={`With other ${noun === "cat" ? "cats" : "dogs"}, with people, and anything that scares them`}
          >
            <textarea
              name="behaviour"
              defaultValue={pet.behaviour}
              rows={3}
              className={cn(field, "py-3.5")}
            />
          </Label>
          <Label text="Anything else we should know">
            <textarea
              name="notes"
              defaultValue={pet.notes}
              rows={3}
              placeholder="Favourite toys, routines, words they know"
              className={cn(field, "py-3.5")}
            />
          </Label>
        </div>
      </Group>

      {error && (
        <p
          role="alert"
          className="mt-8 rounded-2xl bg-[#fde8e1] px-4 py-3 text-[15px] font-medium text-[#9a3412]"
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-sun mt-8 h-14 w-full text-[17px] sm:w-auto sm:px-10"
      >
        {pending ? "Sending…" : `Send ${pet.name}'s details`}
      </button>
    </form>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="mt-12 border-t border-navy/10 pt-8">
      <legend className="sr-only">{title}</legend>
      <h2 className="mb-5 text-[19px] font-semibold" aria-hidden>
        {title}
      </h2>
      {children}
    </fieldset>
  );
}

function Label({
  text,
  hint,
  children,
}: {
  text: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[15px] font-medium">{text}</span>
      {hint && <span className="block text-[13.5px] text-navy/55">{hint}</span>}
      {children}
    </label>
  );
}
