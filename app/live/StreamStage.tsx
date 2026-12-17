'use client';

import { useState } from 'react';
import {
  useTracks,
  VideoTrack,
  useChat,
  useLocalParticipant,
} from '@livekit/components-react';
import { Track } from 'livekit-client';

export default function StreamStage({ isSeller }: { isSeller: boolean }) {
  const tracks = useTracks([Track.Source.Camera]);
  const cameraTrack = tracks[0];

  const { chatMessages, send, isSending } = useChat();
  const [inputText, setInputText] = useState('');

  const { localParticipant } = useLocalParticipant();
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  async function handleFlipCamera() {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    await localParticipant.setCameraEnabled(true, { facingMode: next });
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    await send(inputText.trim());
    setInputText('');
  }

  return (
    <div className="relative h-dvh w-full bg-black text-white overflow-hidden">
      {/* TODO 1: Render <VideoTrack trackRef={cameraTrack} className="h-full w-full object-cover" /> if cameraTrack exists, otherwise a "Waiting for seller..." placeholder */}
      {cameraTrack ? <VideoTrack trackRef={cameraTrack} className="h-full w-full object-cover" /> : <p>Waiting for seller...</p>}

      {/* TODO 2: Top bar with a red "LIVE" badge and a "Flip Camera" button (only if isSeller is true) */}

      {/* TODO 3: Bottom transparent chat overlay:
          - Map over `chatMessages` showing `msg.from?.identity` and `msg.message`
          - A <form onSubmit={handleSendMessage}> with an <input> tied to `inputText` and a Send button */}
    </div>
  );
}
