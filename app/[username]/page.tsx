import { clerkClient, currentUser } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import LiveRoomClient from './LiveRoomClient';

export default async function SellerRoomPage({
    params,
}: {
    params: Promise<{ username: string }>;
}) {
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