'use client';

import { useEffect, useState } from 'react';
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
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
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    async function getToken() {
      try {
        const res = await fetch(`/api/token?room=${encodeURIComponent(room)}`);
        if(!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        setToken(data.token);
      } catch (error) {
        console.error('Error fetching token:', error);
        setError(true);
      }
    }
    getToken();
  }, [room]);

  if (error) return <p>Error fetching token. Please try again later.</p>;

  if (!token) return <p>Loading stream...</p>;

  return (
    <LiveKitRoom
      token={token}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      connect={true}
      video={false}
      audio={false}
    >
      <StreamStage isSeller={isSeller} />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}
