"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.catalog;

type OpenOverlay = "modal" | "sheet" | null;

export function OverlayDemo() {
  const [openOverlay, setOpenOverlay] = useState<OpenOverlay>(null);
  const { message, showToast } = useToast();
  const closeOverlay = () => setOpenOverlay(null);

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => setOpenOverlay("modal")}>
        {text.openModal}
      </Button>
      <Button variant="secondary" onClick={() => setOpenOverlay("sheet")}>
        {text.openSheet}
      </Button>
      <Button variant="secondary" onClick={() => showToast(text.toastMessage)}>
        {text.showToast}
      </Button>

      <Dialog
        open={openOverlay === "modal"}
        onClose={closeOverlay}
        title={text.modalTitle}
      >
        <p>{text.modalBody}</p>
        <Button onClick={closeOverlay}>{text.modalAction}</Button>
      </Dialog>
      <Dialog
        variant="sheet"
        open={openOverlay === "sheet"}
        onClose={closeOverlay}
        title={text.sheetTitle}
      >
        <p>{text.sheetBody}</p>
      </Dialog>
      <Toast message={message} />
    </div>
  );
}
