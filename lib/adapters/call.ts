import {
  ConnectionState,
  Room,
  RoomEvent,
  Track,
  type Participant,
  type RemoteTrack,
} from "livekit-client";
import { z } from "zod";
import { requestApi } from "./api-client";

export type Speaker = "self" | "partner";

export type ParticipantMedia = {
  isMicOn: boolean;
  videoTrack: MediaStreamTrack | null;
};

export type CallStatus = "connecting" | "connected" | "failed";

export type CallEvent =
  | { type: "status"; status: CallStatus }
  | { type: "partner-speaking"; isSpeaking: boolean }
  | { type: "media"; speaker: Speaker; media: ParticipantMedia };

export type CallConnection = {
  setMicOn: (isOn: boolean) => void;
  setCameraOn: (isOn: boolean) => void;
  leave: () => void;
};

export type CallJoiner = (
  roomCode: string,
  onEvent: (event: CallEvent) => void,
) => CallConnection;

const callTokenSchema = z.object({ token: z.string(), url: z.string() });

// Event yang memengaruhi mikrofon atau kamera seorang peserta; tampilan dibaca ulang setelah salah satunya.
const MEDIA_EVENTS = [
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
  RoomEvent.ParticipantDisconnected,
] as const;

function readMedia(participant: Participant | undefined): ParticipantMedia {
  const microphone = participant?.getTrackPublication(Track.Source.Microphone);
  const camera = participant?.getTrackPublication(Track.Source.Camera);
  const isCameraOn = Boolean(camera?.track && !camera.isMuted);
  return {
    isMicOn: Boolean(microphone && !microphone.isMuted),
    videoTrack: isCameraOn ? (camera?.track?.mediaStreamTrack ?? null) : null,
  };
}

function firstRemoteParticipant(room: Room) {
  return room.remoteParticipants.values().next().value;
}

// Suara lawan diputar lewat elemen audio tersembunyi; video ditampilkan sendiri oleh tampilan dari MediaStreamTrack.
function playRemoteAudio(track: RemoteTrack) {
  if (track.kind !== Track.Kind.Audio) return;
  const element = track.attach();
  element.hidden = true;
  document.body.append(element);
}

function stopRemoteAudio(track: RemoteTrack) {
  track.detach().forEach((element) => element.remove());
}

// Panggilan suara Ruang Peran lewat LiveKit. Nama room LiveKit sama dengan Kode Room, kamera mati saat bergabung.
export const joinLiveKitCall: CallJoiner = (roomCode, onEvent) => {
  const room = new Room({ adaptiveStream: true, dynacast: true });
  let hasLeft = false;
  // Pilihan pemain sebelum tersambung diterapkan begitu panggilan tersambung.
  let wantsMic = true;
  let wantsCamera = false;
  const isConnected = () => room.state === ConnectionState.Connected;
  const emit = (event: CallEvent) => {
    if (!hasLeft) onEvent(event);
  };
  const emitMedia = () => {
    emit({
      type: "media",
      speaker: "self",
      media: readMedia(room.localParticipant),
    });
    emit({
      type: "media",
      speaker: "partner",
      media: readMedia(firstRemoteParticipant(room)),
    });
  };

  room
    .on(RoomEvent.TrackSubscribed, playRemoteAudio)
    .on(RoomEvent.TrackUnsubscribed, stopRemoteAudio)
    .on(RoomEvent.ActiveSpeakersChanged, (speakers) =>
      emit({
        type: "partner-speaking",
        isSpeaking: speakers.some(({ isLocal }) => !isLocal),
      }),
    );
  MEDIA_EVENTS.forEach((event) => room.on(event, emitMedia));

  async function connect() {
    emit({ type: "status", status: "connecting" });
    try {
      const { token, url } = await requestApi(
        "/api/livekit/token",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomCode }),
        },
        callTokenSchema,
      );
      if (hasLeft) return;
      await room.connect(url, token);
    } catch {
      emit({ type: "status", status: "failed" });
      return;
    }
    emit({ type: "status", status: "connected" });
    // Izin perangkat yang ditolak tidak memutus panggilan; pemain tetap bisa mendengar lawan.
    await Promise.allSettled([
      room.localParticipant.setMicrophoneEnabled(wantsMic),
      room.localParticipant.setCameraEnabled(wantsCamera),
    ]);
    emitMedia();
  }

  void connect();
  return {
    setMicOn: (isOn) => {
      wantsMic = isOn;
      if (isConnected()) void room.localParticipant.setMicrophoneEnabled(isOn);
    },
    // Kamera yang ditolak izinnya cukup tetap mati; tampilan membaca ulang keadaan sebenarnya.
    setCameraOn: (isOn) => {
      wantsCamera = isOn;
      if (!isConnected()) return;
      void room.localParticipant
        .setCameraEnabled(isOn)
        .catch(() => emitMedia());
    },
    leave: () => {
      hasLeft = true;
      void room.disconnect();
    },
  };
};
