import { useEffect, useEffectEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

type ChannelEventListener = (name: string, payload: unknown) => void;

/** Mendengar broadcast server di channel private; izin mendengar ditentukan policy database. */
export function usePrivateChannel(
  topic: string,
  onEvent: ChannelEventListener,
): void {
  const handleEvent = useEffectEvent(onEvent);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(topic, { config: { private: true } })
      .on("broadcast", { event: "*" }, ({ event, payload }) =>
        handleEvent(event, payload),
      );
    void supabase.realtime.setAuth().then(() => channel.subscribe());
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [topic]);
}
