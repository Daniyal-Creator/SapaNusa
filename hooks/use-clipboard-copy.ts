import { useToast } from "@/hooks/use-toast";

/** Menyalin teks ke clipboard dan memberi tahu hasilnya lewat toast. */
export function useClipboardCopy(failureMessage: string) {
  const { message, showToast } = useToast();

  async function copy(value: string, successMessage: string) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(successMessage);
    } catch {
      showToast(failureMessage);
    }
  }

  return { message, copy };
}
