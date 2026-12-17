import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { Suspense } from 'react';

export default function Home() {
  return (
    <main>
      <h1>fitcam</h1>
      <Suspense>
        <Show when="signed-out">
          <SignInButton />
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </Suspense>

      <p>Waitlist only. An account is required to stream, but you can view streams without an account.</p>
    </main>
  );
}
