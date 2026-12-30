"use client";

import { Mic } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useMicLevel } from "@/hooks/use-mic-level";
import { UI_TEXT } from "@/lib/ui-text";
import { gateEntranceClass } from "./gate-entrance";

const text = UI_TEXT.matchmaking.setup;
const MIC_PROBLEM_MESSAGES = {
  "permission-denied": UI_TEXT.lesson.speaking.permissionDenied,
  unavailable: UI_TEXT.lesson.speaking.unavailable,
};
const METER_BAR_COUNT = 14;

type DeviceCheckButtonProps = {
  isCameraOn: boolean;
  onCameraChange: (isOn: boolean) => void;
};

// Tombol bulat di kiri bawah Ruang Tunggu Ruang Peran, sejajar dengan tombol Kembali (tepi kiri isi halaman
// max-w-6xl lg:px-8): membuka pop up tes mikrofon dan pilihan kamera.
// Di HP dan tablet bawah layar penuh tombol Siap, jadi tombol ini jadi blok selebar penuh di antara header dan
// kartu panel agar tidak menumpuk di atas kartu.
export function DeviceCheckButton({
  isCameraOn,
  onCameraChange,
}: DeviceCheckButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        className={`w-full lg:fixed lg:w-auto lg:bottom-8 lg:left-[max(2rem,calc((100%-72rem)/2+2rem))] lg:z-10 lg:mt-0 ${gateEntranceClass("guide")}`}
      >
        <button
          type="button"
          aria-label={UI_TEXT.roleplayLobby.device}
          onClick={() => setIsOpen(true)}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-[3px] border-card bg-teal px-4 font-heading text-sm font-extrabold text-page shadow-[0_4px_0_var(--color-teal-dark)] transition hover:brightness-110 active:translate-y-1 active:shadow-none lg:inline-flex lg:w-auto lg:min-h-14 lg:px-5 lg:text-base lg:shadow-[0_6px_0_var(--color-teal-dark)]"
        >
          <Mic aria-hidden="true" className="size-5 shrink-0 lg:size-6" />
          <span>{UI_TEXT.roleplayLobby.device}</span>
        </button>
      </div>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={UI_TEXT.roleplayLobby.device}
      >
        <div className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-border-deco bg-surface p-3.5">
          {/* Tes mikrofon hanya berjalan selama pop up terbuka. */}
          {isOpen && <MicTest />}
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 border-t-[1.5px] border-dashed border-border-deco pt-3 text-sm font-bold">
            <span>
              {text.camera}
              <span className="block text-xs font-medium text-muted">
                {text.cameraHint}
              </span>
            </span>
            <input
              type="checkbox"
              checked={isCameraOn}
              onChange={(event) => onCameraChange(event.target.checked)}
              className="size-5.5 shrink-0 accent-primary-active"
            />
          </label>
        </div>
      </Dialog>
    </>
  );
}

function MicTest() {
  const mic = useMicLevel();
  const isTesting = mic.status === "testing";
  const litBars = Math.round(mic.level * METER_BAR_COUNT);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{text.micTest}</span>
        <Button
          variant="secondary"
          onClick={isTesting ? mic.stop : mic.start}
          className="min-h-11 px-4! text-sm"
        >
          {isTesting ? text.micTestStop : text.micTestStart}
        </Button>
      </div>
      <div
        role="meter"
        aria-label={text.micMeter}
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={Number(mic.level.toFixed(2))}
        className="flex h-7 items-end gap-1"
      >
        {Array.from({ length: METER_BAR_COUNT }, (_, index) => (
          <span
            key={index}
            className={`h-full flex-1 rounded-sm transition-colors duration-100 ${index < litBars ? "bg-success" : "bg-surface-strong"}`}
          />
        ))}
      </div>
      {mic.problem ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {MIC_PROBLEM_MESSAGES[mic.problem]}
        </p>
      ) : (
        isTesting && <p className="text-xs text-muted">{text.micHint}</p>
      )}
    </div>
  );
}
