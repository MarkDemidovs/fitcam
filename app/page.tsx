import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import Link from 'next/link';
import { Suspense } from 'react';

async function AuthControls() {
  const user = await currentUser();

  return (
    <>
      <Show when="signed-out">
        <SignInButton />
      </Show>
      <Show when="signed-in">
        <UserButton />
        {user?.username && (
          <Link
            href={`/${encodeURIComponent(user.username)}`}
            className="inline-flex rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
          >
            Go Live
          </Link>
        )}
      </Show>
    </>
  );
}

export default function Home() {
  return (
    <main>
      <h1>fitcam</h1>
      <Suspense fallback={<span>Loading account...</span>}>
        <AuthControls />
      </Suspense>
      <p>Waitlist only. An account is required to stream, but you can view streams without an account.</p>
    </main>
  );
}
