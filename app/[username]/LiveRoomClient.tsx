'use client';

import { useEffect, useState } from 'react';
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import { VideoPresets } from 'livekit-client';
import '@livekit/components-styles';
import StreamStage from './StreamStage';

export default function LiveRoomClient({
  room,
  isSeller,
}: {
  room: string;
  isSeller: boolean;
}) {
  const [token, setToken] = useState('');

  useEffect(() => {
    async function getToken() {
      const res = await fetch(`/api/token?room=${encodeURIComponent(room)}`);
      const data = await res.json();
      setToken(data.token);
    }
    getToken();
  }, [room]);

  if (!token) return <p>Loading stream...</p>;

  return (
    <LiveKitRoom
      token={token}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      connect={true}
      video={isSeller ? { resolution: VideoPresets.h720.resolution } : false}
      audio={isSeller}
    >
      <StreamStage isSeller={isSeller} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}
