'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  useChat,
  useLocalParticipant,
  useParticipants,
  useTracks,
  VideoTrack,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import ThemeButton from '../ThemeButton';

function AvatarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10" cy="7" r="3.2" />
      <path d="M3.8 17c.8-3.3 3.2-5 6.2-5s5.4 1.7 6.2 5" />
    </svg>
  );
}

export default function StreamStage({ isSeller }: { isSeller: boolean }) {
  const tracks = useTracks([Track.Source.Camera]);
  const cameraTrack = tracks.find((track) => track.publication?.track);
  const { chatMessages, send, isSending } = useChat();
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();
  const [inputText, setInputText] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const [phase, setPhase] = useState<'ready' | 'live' | 'ended'>('ready');
  const [ending, setEnding] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState('0:00');
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [microphoneEnabled, setMicrophoneEnabled] = useState(false);
  const [deviceError, setDeviceError] = useState('');

  const [username, setUsername] = useState('');
  const [tempUsername, setTempUsername] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [picture, setPicture] = useState('');
  const popupRef = useRef<HTMLDialogElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
  }, [chatMessages]);

  useEffect(() => {
    if (!isSeller) popupRef.current?.showModal();
  }, [isSeller]);

  useEffect(() => {
    if (phase !== 'live') return;
    const timer = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000);
      setElapsed(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, startedAt]);

  async function toggleCamera() {
    try {
      await localParticipant.setCameraEnabled(!cameraEnabled);
      setCameraEnabled((value) => !value);
      setDeviceError('');
    } catch {
      setDeviceError('No camera available. Allow camera access in your browser, then try again.');
    }
  }

  async function toggleMicrophone() {
    try {
      await localParticipant.setMicrophoneEnabled(!microphoneEnabled);
      setMicrophoneEnabled((value) => !value);
      setDeviceError('');
    } catch {
      setDeviceError('No microphone available. Allow microphone access in your browser, then try again.');
    }
  }

  async function goLive() {
    setPhase('live');
    setStartedAt(Date.now());
    setElapsed('0:00');
    if (!cameraEnabled) await toggleCamera();
    if (!microphoneEnabled) await toggleMicrophone();
  }

  async function endStream() {
    await localParticipant.setCameraEnabled(false);
    await localParticipant.setMicrophoneEnabled(false);
    setCameraEnabled(false);
    setMicrophoneEnabled(false);
    setEnding(false);
    setPhase('ended');
  }

  function handleChatSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!inputText.trim() || isSending) return;
    const sender = isSeller ? 'Seller' : username;
    send(`${sender}: ${inputText.trim()}`);
    setInputText('');
  }

  function openPopup() {
    setTempUsername(username);
    setUsernameError('');
    popupRef.current?.showModal();
    window.setTimeout(() => usernameRef.current?.focus(), 0);
  }

  function handleUsernameSubmit(event: React.FormEvent) {
    event.preventDefault();
    const value = tempUsername.trim();
    if (value.length < 2) {
      setUsernameError('Enter at least 2 characters.');
      usernameRef.current?.focus();
      return;
    }
    setUsername(value);
    popupRef.current?.close();
  }

  function handlePicture(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setPicture(URL.createObjectURL(file));
  }

  const viewerCount = participants.length;

  if (phase === 'ended' && isSeller) {
    return (
      <div className="app studio" data-phase="ended">
        <header className="header">
          <span className="brand">Fitcam</span>
          <span className="badge">Ended</span>
          <div className="header-end"><ThemeButton /></div>
        </header>
        <main className="ended">
          <h1>Stream ended</h1>
          <p>You were live for <span>{elapsed}</span>. The video and chat were not saved.</p>
          <button className="button action" type="button" onClick={() => setPhase('ready')}>Back to studio</button>
        </main>
      </div>
    );
  }

  return (
    <div className={`app ${isSeller ? 'studio' : 'watch'}`} data-phase={isSeller ? phase : 'watch'}>
      <header className="header">
        <span className="brand">Fitcam</span>
        {isSeller ? <span className="badge">{phase === 'live' ? `On air ${elapsed}` : 'Off air'}</span> : null}
        <div className="header-end">
          <span className="viewers">
            <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1.8 10S4.8 4.5 10 4.5 18.2 10 18.2 10 15.2 15.5 10 15.5 1.8 10 1.8 10z" />
              <circle cx="10" cy="10" r="2.4" />
            </svg>
            <span><span>{viewerCount}</span> <span className="word">watching</span></span>
          </span>
          <ThemeButton />
          {isSeller ? (
            <label className="picture">
              <span className="avatar" style={picture ? { backgroundImage: `url("${picture}")` } : undefined} aria-hidden="true"><AvatarIcon /></span>
              <span className="label">{picture ? 'Change picture' : 'Add profile picture'}</span>
              <input className="visually-hidden" type="file" accept="image/*" aria-label="Choose a profile picture" onChange={handlePicture} />
            </label>
          ) : (
            <button className="picture" type="button" onClick={openPopup} aria-label={username ? `${username}, change username or picture` : 'Choose a username'}>
              <span className="avatar" style={picture ? { backgroundImage: `url("${picture}")` } : undefined} aria-hidden="true"><AvatarIcon /></span>
              <span className="label">{username || 'Choose username'}</span>
            </button>
          )}
        </div>
      </header>

      <main className="stage">
        <div className="video">
          {cameraTrack ? <VideoTrack trackRef={cameraTrack} /> : <p>{isSeller ? (cameraEnabled ? 'Waiting for camera' : 'Camera is off') : 'Waiting for the seller’s video'}</p>}
        </div>

        {isSeller ? (
          <div className="controls">
            {!ending ? (
              <div className="control-row">
                <button className="button toggle" type="button" aria-pressed={microphoneEnabled} aria-label="Microphone" onClick={toggleMicrophone}>
                  <svg className="icon-on" width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7.5" y="2" width="5" height="9.5" rx="2.5" /><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v3" /></svg>
                  <svg className="icon-off" width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7.5" y="2" width="5" height="9.5" rx="2.5" /><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v3M3 3l14 14" /></svg>
                  <span className="label">Microphone {microphoneEnabled ? 'on' : 'off'}</span>
                </button>
                <button className="button toggle" type="button" aria-pressed={cameraEnabled} aria-label="Camera" onClick={toggleCamera}>
                  <svg className="icon-on" width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1.8" y="5" width="11" height="10" rx="1.8" /><path d="M12.8 9l5-2.8v7.6l-5-2.8" /></svg>
                  <svg className="icon-off" width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1.8" y="5" width="11" height="10" rx="1.8" /><path d="M12.8 9l5-2.8v7.6l-5-2.8M3 3l14 14" /></svg>
                  <span className="label">Camera {cameraEnabled ? 'on' : 'off'}</span>
                </button>
                <span className="note" role="status">
                  {deviceError || (phase === 'live' && !microphoneEnabled ? 'Viewers can’t hear you.' : phase === 'live' ? '' : 'Nobody can see you yet.')}
                </span>
                {phase === 'live' ? (
                  <button className="button solid large" type="button" onClick={() => setEnding(true)}>End stream</button>
                ) : (
                  <button className="button action large" type="button" onClick={goLive}>Go live</button>
                )}
              </div>
            ) : (
              <div className="control-row">
                <span className="question">End now? Nothing will be saved.</span>
                <button className="button" type="button" style={{ minHeight: 56 }} onClick={() => setEnding(false)}>Cancel</button>
                <button className="button solid large" type="button" onClick={endStream}>End stream</button>
              </div>
            )}
          </div>
        ) : null}

        <section className="chat" aria-label="Chat">
          <h2>Chat</h2>
          <div className="messages" ref={chatContainerRef} role="log" aria-label="Chat messages" tabIndex={0}>
            {chatMessages.length === 0 ? <p className="quiet">{isSeller ? (phase === 'live' ? 'No messages yet.' : 'Chat opens when you go live.') : 'No messages yet.'}</p> : chatMessages.map((message) => {
              const separatorIndex = message.message.indexOf(':');
              const sender = separatorIndex >= 0 ? message.message.slice(0, separatorIndex) : '';
              const text = separatorIndex >= 0 ? message.message.slice(separatorIndex + 1).trimStart() : message.message;
              return (
                <div className="message" key={message.id || message.timestamp}>
                  <span className="avatar small" aria-hidden="true"><AvatarIcon /></span>
                  <div>{sender && <b>{sender}</b>}<span className="text">{text}</span></div>
                </div>
              );
            })}
          </div>
          {isSeller ? (
            <form className="chat-foot" hidden={phase !== 'live'} onSubmit={handleChatSubmit}>
              <input className="field" name="message" type="text" aria-label="Message" placeholder="Write a message" maxLength={200} autoComplete="off" value={inputText} onChange={(event) => setInputText(event.target.value)} />
              <button className="button action" type="submit" disabled={isSending}>Send</button>
            </form>
          ) : username ? (
            <form className="chat-foot" onSubmit={handleChatSubmit}>
              <input className="field" name="message" type="text" aria-label="Message" placeholder="Write a message" maxLength={200} autoComplete="off" value={inputText} onChange={(event) => setInputText(event.target.value)} />
              <button className="button action" type="submit" disabled={isSending}>Send</button>
            </form>
          ) : (
            <div className="chat-foot"><button className="button action wide" type="button" onClick={openPopup}>Join the chat</button></div>
          )}
        </section>
      </main>

      {!isSeller ? (
        <dialog className="popup" ref={popupRef} aria-labelledby="popup-title" onCancel={() => setTempUsername(username)}>
          <h2 id="popup-title">Choose a username</h2>
          <p>It’s temporary. You only need one to chat.</p>
          <form onSubmit={handleUsernameSubmit} noValidate>
            <label className="picture">
              <span className="avatar big" style={picture ? { backgroundImage: `url("${picture}")` } : undefined} aria-hidden="true"><AvatarIcon /></span>
              <span>{picture ? 'Change picture' : 'Add profile picture'}</span>
              <input className="visually-hidden" type="file" accept="image/*" aria-label="Choose a profile picture" onChange={handlePicture} />
            </label>
            <label htmlFor="username">Username</label>
            <input className="field" id="username" ref={usernameRef} name="username" type="text" maxLength={20} autoComplete="off" aria-describedby="username-error" value={tempUsername} onChange={(event) => { setTempUsername(event.target.value); setUsernameError(''); }} />
            <p className="error" id="username-error" role="alert">{usernameError}</p>
            <button className="button action" type="submit">{username ? 'Save' : 'Join the chat'}</button>
            <button className="button" type="button" onClick={() => popupRef.current?.close()}>{username ? 'Cancel' : 'Just watch'}</button>
          </form>
        </dialog>
      ) : null}
    </div>
  );
}
