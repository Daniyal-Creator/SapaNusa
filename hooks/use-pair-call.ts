import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  joinLiveKitCall,
  type CallConnection,
  type CallJoiner,
  type CallStatus,
  type ParticipantMedia,
  type Speaker,
} from "@/lib/adapters/call";

type UsePairCallOptions = {
  roomCode: string;
  isActive: boolean;
  isMicOn: boolean;
  isCameraOn: boolean;
  joinCall?: CallJoiner;
};

const NO_MEDIA: ParticipantMedia = { isMicOn: false, videoTrack: null };
const NO_MEDIA_YET: Record<Speaker, ParticipantMedia> = {
  self: NO_MEDIA,
  partner: NO_MEDIA,
};

// Suara dan kamera antarpemain. Panggilan ditutup begitu sesi berhenti, apa pun penyebabnya.
export function usePairCall({
  roomCode,
  isActive,
  isMicOn,
  isCameraOn,
  joinCall = joinLiveKitCall,
}: UsePairCallOptions) {
  const [status, setStatus] = useState<CallStatus>("connecting");
  const [isPartnerSpeaking, setIsPartnerSpeaking] = useState(false);
  const [media, setMedia] = useState(NO_MEDIA_YET);
  const connectionRef = useRef<CallConnection | null>(null);
  const readDevices = useEffectEvent(() => ({ isMicOn, isCameraOn }));

  useEffect(() => {
    if (!isActive) return;
    const connection = joinCall(roomCode, (event) => {
      if (event.type === "status") setStatus(event.status);
      else if (event.type === "partner-speaking") {
        setIsPartnerSpeaking(event.isSpeaking);
      } else {
        setMedia((current) => ({ ...current, [event.speaker]: event.media }));
      }
    });
    const devices = readDevices();
    connection.setMicOn(devices.isMicOn);
    connection.setCameraOn(devices.isCameraOn);
    connectionRef.current = connection;
    return () => {
      connection.leave();
      connectionRef.current = null;
      setIsPartnerSpeaking(false);
      setMedia(NO_MEDIA_YET);
    };
  }, [isActive, roomCode, joinCall]);

  useEffect(() => {
    connectionRef.current?.setMicOn(isMicOn);
  }, [isMicOn]);

  useEffect(() => {
    connectionRef.current?.setCameraOn(isCameraOn);
  }, [isCameraOn]);

  return { status, isPartnerSpeaking, media };
}
