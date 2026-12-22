import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import Link from 'next/link';
import { Suspense } from 'react';
import ThemeButton from './ThemeButton';

async function AuthControls() {
  const user = await currentUser();

  return (
    <>
      <Show when="signed-out">
        <SignInButton>
          <button className="button" type="button" style={{ minHeight: 44, borderColor: 'transparent' }}>Sign in</button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
        {user?.username && (
          <Link
            href={`/${encodeURIComponent(user.username)}`}
            className="button"
            style={{ minHeight: 44 }}
          >
            Studio
          </Link>
        )}
      </Show>
    </>
  );
}

async function HeroAuthAction() {
  const user = await currentUser();

  if (!user) {
    return (
      <SignInButton>
        <button className="button action" type="button" style={{ fontSize: 17, paddingInline: 24 }}>Sign in to stream</button>
      </SignInButton>
    );
  }

  return (
    <Link
      className="button action"
      href={user.username ? `/${encodeURIComponent(user.username)}` : '/'}
      style={{ fontSize: 17, paddingInline: 24 }}
    >
      Sign in to stream
    </Link>
  );
}

export default function Home() {
  return (
    <main className="home">
      <header className="header">
        <span className="brand">Fitcam</span>
        <div className="header-end">
          <ThemeButton />
          <Suspense fallback={<span aria-label="Loading account" />}>
            <AuthControls />
          </Suspense>
        </div>
      </header>

      <section className="hero">
        <h1>Present your products on live video</h1>
        <p className="hero-text">Fitcam is a streaming studio for sellers. Turn on your camera, go live, and show people what you have.</p>
        <div className="hero-actions">
          <Suspense fallback={<button className="button action" type="button">Sign in to stream</button>}>
            <HeroAuthAction />
          </Suspense>
          <span className="quiet">Streaming is open to whitelisted accounts only.</span>
        </div>
      </section>

      <section className="how">
        <div className="how-inner">
          <h2>How it works</h2>
          <dl className="steps">
            <div><dt>Prepare</dt><dd>Turn on your camera and check the picture. Nobody can see you until you go live.</dd></div>
            <div><dt>Go live</dt><dd>One button starts the stream. The studio clearly changes while you’re on air and shows how long you’ve been live.</dd></div>
            <div><dt>No recordings</dt><dd>Streams aren’t saved and there are no replays. When you end a stream, it’s gone.</dd></div>
            <div><dt>No checkout</dt><dd>Fitcam is for showing products. Nothing is sold on the platform.</dd></div>
            <div><dt>Access</dt><dd>Only whitelisted accounts can stream. Anyone can watch without an account, and chat with a temporary username.</dd></div>
          </dl>
        </div>
      </section>
    </main>
  );
}
