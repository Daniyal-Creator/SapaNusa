"use client";

import { Star } from "lucide-react";
import { useState, useTransition } from "react";
import { submitPeerRating } from "@/app/main/ruang-peran/[code]/laporan/actions";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  MAX_STARS,
  PEER_TAGS,
  type PeerRating,
  type PeerTag,
} from "@/lib/game/peer-rating";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.report.rating;
const STAR_VALUES = Array.from({ length: MAX_STARS }, (_, index) => index + 1);

type SubmitState = "idle" | "sent" | "failed";

type PeerRatingFormProps = {
  roomCode: string;
  partnerName: string;
  initialRating: PeerRating | null;
};

export function PeerRatingForm({
  roomCode,
  partnerName,
  initialRating,
}: PeerRatingFormProps) {
  const [stars, setStars] = useState(initialRating?.stars ?? 0);
  const [tags, setTags] = useState<PeerTag[]>(initialRating?.tags ?? []);
  const [submitState, setSubmitState] = useState<SubmitState>(
    initialRating ? "sent" : "idle",
  );
  const [isPending, startTransition] = useTransition();

  function toggleTag(tag: PeerTag) {
    setTags(
      tags.includes(tag) ? tags.filter((item) => item !== tag) : [...tags, tag],
    );
  }

  function submit() {
    startTransition(async () => {
      const isSaved = await submitPeerRating(roomCode, { stars, tags });
      setSubmitState(isSaved ? "sent" : "failed");
    });
  }

  if (submitState === "sent") {
    return (
      <p
        role="status"
        className="rounded-2xl bg-success-tint px-3.5 py-3 text-sm font-bold text-success"
      >
        {text.thanks}
      </p>
    );
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-border-deco bg-surface p-3.5 motion-safe:animate-rise">
      <div>
        <h2 className="text-lg leading-tight">{text.title(partnerName)}</h2>
        <p className="text-xs text-muted">{text.hidden(partnerName)}</p>
      </div>
      <fieldset className="flex flex-col items-center gap-1">
        <legend className="sr-only">{text.starsLabel(partnerName)}</legend>
        <div className="flex gap-1">
          {STAR_VALUES.map((value) => (
            <label
              key={value}
              className="grid size-12 cursor-pointer place-items-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-gold"
            >
              <input
                type="radio"
                name="peer-stars"
                value={value}
                checked={stars === value}
                onChange={() => setStars(value)}
                aria-label={text.star(value)}
                className="sr-only"
              />
              <Star
                aria-hidden
                className={`size-9 transition-colors ${value <= stars ? "fill-gold text-primary-active" : "text-disabled"}`}
              />
            </label>
          ))}
        </div>
        <span aria-live="polite" className="text-sm font-bold text-muted">
          {text.starHints[stars]}
        </span>
      </fieldset>
      <div
        role="group"
        aria-label={text.tagsLabel}
        className="flex flex-wrap justify-center gap-1.5"
      >
        {PEER_TAGS.map((tag) => (
          <Chip
            key={tag}
            selected={tags.includes(tag)}
            onClick={() => toggleTag(tag)}
          >
            {text.tags[tag]}
          </Chip>
        ))}
      </div>
      {submitState === "failed" && (
        <p role="alert" className="text-sm font-bold text-danger">
          {text.failed}
        </p>
      )}
      <Button onClick={submit} disabled={stars === 0 || isPending}>
        {isPending ? text.submitting : text.submit}
      </Button>
    </section>
  );
}
