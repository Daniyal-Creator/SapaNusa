"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  dragCropView,
  getCropRect,
  INITIAL_CROP_VIEW,
  MAX_CROP_ZOOM,
  MIN_CROP_ZOOM,
  type CropView,
} from "@/lib/profile-photo-crop";
import { renderCroppedPhoto } from "@/lib/profile-photo-image";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.profile.photo;
const SLIDER_STEP = 0.01;
const PAN_RANGE = { min: -1, max: 1 };

type PhotoCropDialogProps = {
  /** Gambar yang sedang dipotong; null berarti dialog tertutup. */
  image: HTMLImageElement | null;
  onCancel: () => void;
  /** Mengembalikan true bila tersimpan; bila gagal, dialog tetap terbuka dengan potongan yang sama. */
  onSave: (photo: Blob) => Promise<boolean>;
};

// Dialog tetap terpasang dan hanya berganti open, seperti dialog lain: memasangnya langsung terbuka membuat Strict Mode menutupnya lagi.
export function PhotoCropDialog({
  image,
  onCancel,
  onSave,
}: PhotoCropDialogProps) {
  return (
    <Dialog open={image !== null} onClose={onCancel} title={text.cropTitle}>
      {image && (
        <CropEditor
          key={image.src}
          image={image}
          onCancel={onCancel}
          onSave={onSave}
        />
      )}
    </Dialog>
  );
}

type CropEditorProps = PhotoCropDialogProps & { image: HTMLImageElement };

function CropEditor({ image, onCancel, onSave }: CropEditorProps) {
  const [view, setView] = useState<CropView>(INITIAL_CROP_VIEW);
  const [isSaving, setIsSaving] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);
  const imageSize = { width: image.naturalWidth, height: image.naturalHeight };
  const rect = getCropRect(imageSize, view);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    lastPointer.current = { x: event.clientX, y: event.clientY };
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const last = lastPointer.current;
    if (!last) return;
    const frameSize = event.currentTarget.getBoundingClientRect().width;
    setView(
      dragCropView(
        imageSize,
        view,
        event.clientX - last.x,
        event.clientY - last.y,
        frameSize,
      ),
    );
    lastPointer.current = { x: event.clientX, y: event.clientY };
  }

  async function save() {
    setIsSaving(true);
    const isSaved = await renderCroppedPhoto(image, rect)
      .then(onSave)
      .catch(() => false);
    setIsSaving(false);
    setHasFailed(!isSaved);
  }

  return (
    <>
      <p className="text-sm text-muted">{text.cropHint}</p>
      <div
        role="img"
        aria-label={text.cropFrameLabel}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={() => (lastPointer.current = null)}
        onPointerCancel={() => (lastPointer.current = null)}
        className="relative mx-auto my-4 aspect-square w-full max-w-64 cursor-grab touch-none overflow-hidden rounded-full border-[3px] border-gold bg-surface active:cursor-grabbing"
      >
        {/* Object URL lokal tidak bisa dioptimasi Next; ukuran dan posisinya diatur dari persegi potongan. */}
        <Image
          src={image.src}
          alt=""
          width={imageSize.width}
          height={imageSize.height}
          unoptimized
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            width: `${(imageSize.width / rect.size) * 100}%`,
            left: `${(-rect.x / rect.size) * 100}%`,
            top: `${(-rect.y / rect.size) * 100}%`,
          }}
        />
      </div>

      <div className="flex flex-col gap-3">
        <CropSlider
          label={text.zoom}
          min={MIN_CROP_ZOOM}
          max={MAX_CROP_ZOOM}
          value={view.zoom}
          onChange={(zoom) => setView({ ...view, zoom })}
        />
        <CropSlider
          label={text.panX}
          {...PAN_RANGE}
          value={view.panX}
          onChange={(panX) => setView({ ...view, panX })}
        />
        <CropSlider
          label={text.panY}
          {...PAN_RANGE}
          value={view.panY}
          onChange={(panY) => setView({ ...view, panY })}
        />
      </div>

      {hasFailed && (
        <p role="alert" className="mt-3 text-sm font-bold text-danger">
          {text.saveFailed}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          {text.cancel}
        </Button>
        <Button onClick={save} disabled={isSaving}>
          {isSaving ? text.saving : hasFailed ? text.retry : text.save}
        </Button>
      </div>
    </>
  );
}

type CropSliderProps = {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
};

function CropSlider({ label, min, max, value, onChange }: CropSliderProps) {
  return (
    <label className="flex flex-col gap-1 text-sm font-bold text-heading">
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={SLIDER_STEP}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="accent-primary"
      />
    </label>
  );
}
