import { useExpiringState } from "@/hooks/use-expiring-state";

const TOAST_DURATION_MS = 3000;

export function useToast() {
  const [message, setMessage] = useExpiringState<string>(TOAST_DURATION_MS);

  return { message, showToast: (text: string) => setMessage(text) };
}
