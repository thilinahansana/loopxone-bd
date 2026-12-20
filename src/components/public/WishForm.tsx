"use client";

import { useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, ImagePlus, LoaderCircle, Send, X } from "lucide-react";
import { submitWish } from "@/app/birthday/wishes/actions";
import { Confetti, type ConfettiHandle } from "@/components/animations/Confetti";
import { avatarPresets } from "@/data/public-content";
import { wishSchema, type WishData, type WishInput } from "@/lib/validation/wish";

const fieldClass =
  "w-full rounded-2xl border border-wine/15 bg-white/80 px-4 py-3 text-base text-ink placeholder:text-ink/35 transition focus:border-gold focus:bg-white focus:ring-4 focus:ring-gold/15 focus:outline-none aria-[invalid=true]:border-rose-soft";

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-sm text-[#a3394d]">
      {message}
    </p>
  ) : null;
}

export function WishForm() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message?: string } | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const confetti = useRef<ConfettiHandle>(null);
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  /** Shrinks the photo in the browser before upload (fast on mobile data). */
  const pickPhoto = async (file: File | undefined) => {
    setPhotoError(null);
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setPhotoError("Please choose a JPEG, PNG or WebP photo.");
    if (file.size > 15 * 1024 * 1024) return setPhotoError("That photo is too large.");
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
      if (!blob) throw new Error("encode");
      if (photo) URL.revokeObjectURL(photo.url);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setPhotoError("We couldn’t read that photo. Please try another.");
    }
  };

  const clearPhoto = () => {
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto(null);
  };

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<WishInput, unknown, WishData>({
    resolver: zodResolver(wishSchema),
    defaultValues: { name: "", relationship: "", location: "", message: "", avatar: "rose" },
  });

  const messageLength = watch("message")?.length ?? 0;
  const selectedAvatar = watch("avatar");

  const onSubmit = (data: WishData) => {
    setResult(null);
    const fd = new FormData();
    fd.set("name", data.name);
    fd.set("relationship", data.relationship ?? "");
    fd.set("location", data.location ?? "");
    fd.set("message", data.message);
    if (data.avatar) fd.set("avatar", data.avatar);
    fd.set("startedAt", String(startedAt));
    const honeypot = (document.getElementById("wish-website") as HTMLInputElement | null)?.value ?? "";
    fd.set("website", honeypot);
    if (photo) fd.set("photo", photo.blob, "photo.jpg");

    startTransition(async () => {
      const res = await submitWish(fd);
      if (res.status === "success") {
        setResult({ ok: true });
        reset();
        clearPhoto();
        setStartedAt(Date.now());
        confetti.current?.burst();
      } else {
        if (res.fieldErrors) {
          for (const [key, message] of Object.entries(res.fieldErrors)) {
            if (message) setError(key as keyof WishInput, { message });
          }
        }
        setResult({ ok: false, message: res.message });
      }
    });
  };

  return (
    <div className="glass-light relative rounded-[2rem] p-6 sm:p-9">
      <Confetti ref={confetti} />
      <AnimatePresence mode="wait">
        {result?.ok ? (
          <motion.div
            key="thanks"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="py-10 text-center"
            role="status"
          >
            <Heart className="mx-auto size-10 fill-rose-soft text-rose-soft" aria-hidden />
            <h3 className="mt-4 font-serif text-3xl text-wine">Thank you for your wish!</h3>
            <p className="mx-auto mt-3 max-w-sm text-ink/70">
              It will appear on the wall once it has been reviewed. My Love is going to adore it.
            </p>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="mt-6 inline-flex min-h-11 items-center rounded-full border border-wine/25 px-6 text-xs font-semibold tracking-[0.16em] text-wine uppercase transition hover:bg-white"
            >
              Send another wish
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid gap-5"
          >
            <div className="text-center">
              <h3 className="font-serif text-3xl text-wine sm:text-4xl">Leave a birthday wish</h3>
              <p className="mt-2 text-sm text-ink/60">Wishes appear on the wall after a quick review.</p>
            </div>

            {/* Honeypot: invisible to people, tempting to bots. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="wish-website">Website</label>
              <input id="wish-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="wish-name" className="mb-1.5 block text-sm font-semibold text-wine">
                  Your name <span className="text-rose-soft">*</span>
                </label>
                <input
                  id="wish-name"
                  autoComplete="name"
                  maxLength={60}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "wish-name-error" : undefined}
                  className={fieldClass}
                  placeholder="Your name"
                  {...register("name")}
                />
                <FieldError id="wish-name-error" message={errors.name?.message} />
              </div>
              <div>
                <label htmlFor="wish-relationship" className="mb-1.5 block text-sm font-semibold text-wine">
                  Relationship to My Love <span className="font-normal text-ink/45">(optional)</span>
                </label>
                <input
                  id="wish-relationship"
                  maxLength={60}
                  aria-invalid={Boolean(errors.relationship)}
                  className={fieldClass}
                  placeholder="Friend, cousin, colleague…"
                  {...register("relationship")}
                />
                <FieldError id="wish-relationship-error" message={errors.relationship?.message} />
              </div>
              <div>
                <label htmlFor="wish-location" className="mb-1.5 block text-sm font-semibold text-wine">
                  Location <span className="font-normal text-ink/45">(optional)</span>
                </label>
                <input
                  id="wish-location"
                  maxLength={60}
                  autoComplete="address-level2"
                  aria-invalid={Boolean(errors.location)}
                  className={fieldClass}
                  placeholder="Colombo, Kandy, London…"
                  {...register("location")}
                />
                <FieldError id="wish-location-error" message={errors.location?.message} />
              </div>
            </div>

            <div>
              <label htmlFor="wish-message" className="mb-1.5 block text-sm font-semibold text-wine">
                Your birthday message <span className="text-rose-soft">*</span>
              </label>
              <textarea
                id="wish-message"
                rows={5}
                maxLength={600}
                aria-invalid={Boolean(errors.message)}
                aria-describedby="wish-message-count"
                className={`${fieldClass} resize-y font-serif text-lg leading-relaxed`}
                placeholder="Write something from the heart…"
                {...register("message")}
              />
              <div className="mt-1.5 flex items-start justify-between gap-4">
                <FieldError id="wish-message-error" message={errors.message?.message} />
                <span id="wish-message-count" className="ml-auto text-xs text-ink/45 tabular-nums">
                  {messageLength}/600
                </span>
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-wine">
                Pick an avatar <span className="font-normal text-ink/45">or add a photo (optional)</span>
              </legend>
              <div className="flex flex-wrap items-center gap-2.5">
                {avatarPresets.map((preset) => {
                  const active = !photo && selectedAvatar === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        clearPhoto();
                        setValue("avatar", preset.id);
                      }}
                      aria-pressed={active}
                      aria-label={preset.label}
                      className={`grid size-12 place-items-center rounded-full bg-gradient-to-br text-xl transition ${preset.bg} ${
                        active ? "scale-110 ring-2 ring-wine ring-offset-2 ring-offset-cream" : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      <span aria-hidden>{preset.emoji}</span>
                    </button>
                  );
                })}
                {photo ? (
                  <span className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the visitor's own photo */}
                    <img src={photo.url} alt="Your photo" className="size-12 scale-110 rounded-full object-cover ring-2 ring-wine ring-offset-2 ring-offset-cream" />
                    <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-wine text-cream">
                      <X className="size-3.5" />
                    </button>
                  </span>
                ) : (
                  <label className="grid size-12 cursor-pointer place-items-center rounded-full border border-dashed border-wine/30 text-wine/70 transition hover:border-wine hover:text-wine focus-within:ring-2 focus-within:ring-gold">
                    <ImagePlus className="size-5" aria-hidden />
                    <span className="sr-only">Upload a photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        void pickPhoto(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
              {photoError && <p className="mt-2 text-sm text-[#a3394d]">{photoError}</p>}
              {photo && <p className="mt-2 text-xs text-ink/50">Your photo will only be shown once your wish is approved.</p>}
            </fieldset>

            {result && !result.ok && (
              <p role="alert" className="rounded-2xl bg-[#a3394d]/10 px-4 py-3 text-sm text-[#8a2f40]">
                {result.message}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-wine px-8 text-xs font-semibold tracking-[0.2em] text-cream uppercase shadow-[0_14px_40px_-14px_rgba(107,39,55,0.7)] transition hover:bg-[#7d2f42] disabled:opacity-70"
            >
              {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
              {pending ? "Sending" : "Send my wish"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
