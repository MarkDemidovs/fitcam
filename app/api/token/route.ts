import { AccessToken } from 'livekit-server-sdk';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get('room') || 'fitcam-demo';
  const role = req.nextUrl.searchParams.get('role') || 'viewer';
  const username =
    req.nextUrl.searchParams.get('username') ||
    `${role === 'seller' ? 'Seller' : 'Buyer'}-${Math.floor(1000 + Math.random() * 9000)}`;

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
      identity: username,
      ttl: '2h',
    }
  );

  at.addGrant({
    roomJoin: true,
    room,
    canPublish: role === 'seller', // Only seller broadcasts video/audio
    canSubscribe: true,            // Everyone watches the stream
    canPublishData: true,          // Everyone can chat in real time
  });

  const token = await at.toJwt();
  return NextResponse.json({ token });
}
