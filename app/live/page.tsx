'use client'

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import StreamStage from "./StreamStage"
import '@livekit/components-styles';


export function LiveStream() {
    const [token, setToken] = useState('');

    const searchParams = useSearchParams();
    const room = searchParams.get('room');
    const role = searchParams.get('role') || 'viewer';
    const isSeller = role === 'seller';

    useEffect(() => {
        async function getToken() {
            const res = await fetch(`/api/token?room=${room}&role=${role}`);
            const data = await res.json();
            setToken(data.token);
        }

        getToken();
    }, [room, role])

    if (!token) return <p>Loading stream...</p>;

    return (
        <LiveKitRoom
            token={token}
            serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
            connect={true}
            video={isSeller}
            audio={isSeller}
        >
            <StreamStage isSeller={isSeller}/>
            <RoomAudioRenderer />

        </LiveKitRoom>

    )

}

export default function LivePage() {
    return (
        <Suspense fallback={<p>Loading...</p>}>
            <LiveStream />
        </Suspense>
    );
}