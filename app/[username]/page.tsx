import { clerkClient, currentUser } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import LiveRoomClient from './LiveRoomClient';

type SellerRoomPageProps = {
    params: Promise<{ username: string }>;
};

export default function SellerRoomPage({ params }: SellerRoomPageProps) {
    return (
        <Suspense
            fallback={
                <p className="flex h-dvh items-center justify-center bg-black text-white">
                    Loading stream...
                </p>
            }
        >
            <SellerRoom params={params} />
        </Suspense>
    );
}

async function SellerRoom({ params }: SellerRoomPageProps) {
    const { username } = await params;

    const client = await clerkClient();
    const { data: users } = await client.users.getUserList({ username: [username] });

    if (users.length === 0) {
        notFound();
    }

    const loggedInUser = await currentUser();
    const isSeller = loggedInUser?.username === username;

    return <LiveRoomClient room={username} isSeller={isSeller} />;
} 