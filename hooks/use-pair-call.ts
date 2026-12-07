import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  simulatedCall,
  type CallConnection,
  type CallJoiner,
  type Speaker,
} from "@/lib/adapters/call";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { LanguageCode } from "@/lib/languages";

type UsePairCallOptions = {
  card: RoleplayCard;
  languageCode: LanguageCode;
  isActive: boolean;
  isMicOn: boolean;
  onLine: (speaker: Speaker, text: string) => void;
  onCorrections: (count: number) => void;
  joinCall?: CallJoiner;
};

const NOBODY_SPEAKING: Record<Speaker, boolean> = {
  self: false,
  partner: false,
};

export function usePairCall({
  card,
  languageCode,
  isActive,
  isMicOn,
  onLine,
  onCorrections,
  joinCall = simulatedCall,
}: UsePairCallOptions) {
  const [speaking, setSpeaking] = useState(NOBODY_SPEAKING);
  const connectionRef = useRef<CallConnection | null>(null);
  const handleLine = useEffectEvent(onLine);
  const handleCorrections = useEffectEvent(onCorrections);
  const readMicState = useEffectEvent(() => isMicOn);

  // Panggilan ditutup begitu sesi berhenti, apa pun penyebabnya.
  useEffect(() => {
    if (!isActive) return;
    const connection = joinCall({ card, languageCode }, (event) => {
      if (event.type === "speaking") {
        setSpeaking((current) => ({
          ...current,
          [event.speaker]: event.isSpeaking,
        }));
      } else if (event.type === "transcript") {
        handleLine(event.speaker, event.text);
      } else {
        handleCorrections(event.addedCount);
      }
    });
    connection.setMicOn(readMicState());
    connectionRef.current = connection;
    return () => {
      connection.leave();
      setSpeaking(NOBODY_SPEAKING);
    };
  }, [isActive, card, languageCode, joinCall]);

  useEffect(() => {
    connectionRef.current?.setMicOn(isMicOn);
  }, [isMicOn]);

  return speaking;
}
