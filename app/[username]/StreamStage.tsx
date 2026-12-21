'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  useTracks,
  VideoTrack,
  useChat,
  useLocalParticipant,
  useParticipants,
  useConnectionState,
} from '@livekit/components-react';
import { ConnectionState, Track, VideoPresets } from 'livekit-client';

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

  const {
    localParticipant,
    isMicrophoneEnabled,
    lastMicrophoneError,
  } = useLocalParticipant();
  const connectionState = useConnectionState();
  const micStartupAttempted = useRef(false);
  const [micActionError, setMicActionError] = useState('');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  useEffect(() => {
    if (
      !isSeller ||
      connectionState !== ConnectionState.Connected ||
      micStartupAttempted.current
    ) {
      return;
    }

    micStartupAttempted.current = true;
    localParticipant.setMicrophoneEnabled(true).catch((error: unknown) => {
      setMicActionError(
        error instanceof Error ? error.message : 'Could not start the microphone.',
      );
    });
  }, [connectionState, isSeller, localParticipant]);

  async function handleToggleMicrophone() {
    setMicActionError('');
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch (error) {
      setMicActionError(
        error instanceof Error ? error.message : 'Could not access the microphone.',
      );
    }
  }

  async function handleFlipCamera() {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    const cameraTrack = localParticipant.getTrackPublication(Track.Source.Camera)?.track;

    if (cameraTrack) {
      await cameraTrack.restartTrack({
        facingMode: next,
        resolution: VideoPresets.h720.resolution,
      });
    } else {
      await localParticipant.setCameraEnabled(true, {
        facingMode: next,
        resolution: VideoPresets.h720.resolution,
      });
    }

    setFacingMode(next);
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    const sender = isSeller ? 'Seller' : username;
    await send(`${sender}: ${inputText.trim()}`);
    setInputText('');

    
  }


  const [username, setUsername] = useState('');
  const [tempUsername, setTempUsername] = useState('');

  const participants = useParticipants();
  return (
    <div className="relative h-dvh w-full bg-black text-white overflow-hidden">
      {cameraTrack ? <VideoTrack trackRef={cameraTrack} className="h-full w-full object-cover" /> : <p>Waiting for seller...</p>}

      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
          {cameraTrack ? 'LIVE' : 'OFFLINE'}
        </span>

        {!isSeller && !username ? <div className="flex rounded-lg flex-col justify-around items-center fixed z-50 bg-black/75 inset-0 m-auto w-11/12 max-w-md h-1/2">
          <p>Enter a username to continue:</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const nextUsername = tempUsername.trim();
              if (nextUsername) setUsername(nextUsername);
            }}
            className="flex w-10/12 gap-2"
          >
            <input
              type="text"
              placeholder="Username"
              className="flex-1 rounded-full bg-white/10 px-3 py-2 text-white placeholder-white/50 backdrop-blur-md outline-none"
              value={tempUsername}
              onChange={(e) => setTempUsername(e.target.value)}
            />
            <button type="submit" className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-black disabled:opacity-50">
              Set
            </button>
          </form>
        </div> : null}
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-black/60 px-3 py-1 text-xs font-bold backdrop-blur-md">
            👁️ <span>{participants.length}</span>
          </div>
          {isSeller && (
            <button
              onClick={handleFlipCamera}
              className="rounded-full bg-black/60 px-4 py-2 text-xs font-medium backdrop-blur-md"
            >
              Flip Camera
            </button>
          )}
          {isSeller && (
            <button
              onClick={handleToggleMicrophone}
              className="rounded-full bg-black/60 px-4 py-2 text-xs font-medium backdrop-blur-md"
              title={isMicrophoneEnabled ? 'Mute microphone' : 'Enable microphone'}
            >
              {isMicrophoneEnabled ? 'Mic On' : 'Mic Off'}
            </button>
          )}
        </div>
      </div>

      {isSeller && (micActionError || lastMicrophoneError) && (
        <div
          role="alert"
          className="absolute left-4 right-4 top-16 z-20 rounded-lg bg-red-950/90 px-4 py-3 text-sm backdrop-blur-md"
        >
          <span>Microphone error: {micActionError || lastMicrophoneError?.message}</span>
          <button
            type="button"
            onClick={handleToggleMicrophone}
            className="ml-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black"
          >
            Retry
          </button>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <div ref={chatContainerRef} className="mb-3 max-h-56 overflow-y-auto space-y-1.5">
          {chatMessages.map((msg) => {
            const separatorIndex = msg.message.indexOf(':');
            const sender = separatorIndex >= 0 ? msg.message.slice(0, separatorIndex) : '';
            const message = separatorIndex >= 0 ? msg.message.slice(separatorIndex + 1).trimStart() : msg.message;

            console.log(msg);
            return (
              <div key={msg.id || msg.timestamp} className="w-fit rounded-2xl bg-black/50 px-3 py-1.5 text-sm backdrop-blur-sm">
                {sender && (
                  <span className="font-bold text-amber-300 mr-2">
                    {sender}
                  </span>
                )}
                <span>{message}</span>
              </div>
            );
          })}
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
