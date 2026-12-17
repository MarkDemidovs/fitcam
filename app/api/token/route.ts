import { AccessToken } from 'livekit-server-sdk';
import { currentUser } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get('room') || 'fitcam-demo';

  const user = await currentUser();
  const isSeller = Boolean(user && user.username === room);

  const identity =
    (isSeller && user?.username) ||
    req.nextUrl.searchParams.get('username') ||
    `Buyer-${Math.floor(1000 + Math.random() * 9000)}`;

  if (!process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET) {
    return NextResponse.json(
      { error: 'Missing LiveKit environment variables' },
      { status: 500 }
    );
  }

  const at = new AccessToken(
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET,
    {
      identity,
      ttl: '2h',
    }
  );

  at.addGrant({
    roomJoin: true,
    room,
    canPublish: isSeller,
    canSubscribe: true,
    canPublishData: true,
  });

  const token = await at.toJwt();
  return NextResponse.json({ token });
}
