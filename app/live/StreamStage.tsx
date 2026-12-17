'use client';

import { useLayoutEffect, useRef, useState } from 'react';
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
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [chatMessages]);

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
      {cameraTrack ? <VideoTrack trackRef={cameraTrack} className="h-full w-full object-cover" /> : <p>Waiting for seller...</p>}

      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
          {cameraTrack ? 'LIVE' : 'OFFLINE'}
        </span>

        {isSeller && (
          <button
            onClick={handleFlipCamera}
            className="rounded-full bg-black/60 px-4 py-2 text-xs font-medium backdrop-blur-md"
          >
            Flip Camera
          </button>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <div ref={chatContainerRef} className="mb-3 max-h-56 overflow-y-auto space-y-1.5">
          {chatMessages.map((msg) => (
            <div key={msg.id || msg.timestamp} className="w-fit rounded-2xl bg-black/50 px-3 py-1.5 text-sm backdrop-blur-sm">
              <span className="font-bold text-amber-300 mr-2">
                {msg.from?.identity || 'User'}:
              </span>
              <span>{msg.message}</span>
            </div>
          ))}
        </div>


        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type item number (e.g. 104)..."
            className="flex-1 rounded-full bg-white/15 px-4 py-2 text-sm text-white placeholder-white/60 backdrop-blur-md outline-none"
          />
          <button
            type="submit"
            disabled={isSending}
            className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
