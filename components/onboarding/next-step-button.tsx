import { ArrowRight } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

// Panah ikut terdorong saat tombol disorot atau ditekan, tanda langkah berikutnya sudah menunggu.
export function NextStepButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Button {...props} className="group">
      {UI_TEXT.onboarding.next}
      <ArrowRight
        aria-hidden="true"
        className="size-5 transition-transform duration-150 ease-out group-hover:translate-x-1 group-active:translate-x-2 motion-reduce:transition-none"
      />
    </Button>
  );
}
