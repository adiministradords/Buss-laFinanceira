'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { PointerEvent } from 'react';

type Gesture = 'boas-vindas' | 'joinha' | 'grafico';
const motionQuery = 'screen and (prefers-reduced-motion: no-preference)';
const clips = new Map<Gesture, Promise<Blob>>();

function subscribeToMotion(listener: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

const allowsMotion = () => window.matchMedia(motionQuery).matches;
const serverAllowsMotion = () => false;

function getClip(gesture: Gesture) {
  const cached = clips.get(gesture);
  if (cached) return cached;
  const clip = fetch('/mascote/' + gesture + '.webp', {cache: 'force-cache'})
    .then(response => {
      if (!response.ok) throw new Error('Mascot clip unavailable');
      return response.blob();
    })
    .catch(error => {
      clips.delete(gesture);
      throw error;
    });
  clips.set(gesture, clip);
  return clip;
}

export default function Mascot({gesture, insideControl = false}: {gesture: Gesture; insideControl?: boolean}) {
  const source = useRef<HTMLSourceElement>(null);
  const activeUrl = useRef<string | null>(null);
  const motion = useSyncExternalStore(subscribeToMotion, allowsMotion, serverAllowsMotion);
  const path = '/mascote/' + gesture + '.webp';

  useEffect(() => () => {
    if (activeUrl.current) URL.revokeObjectURL(activeUrl.current);
  }, []);

  async function replay() {
    const target = source.current;
    if (!target || !motion) return;
    try {
      const clip = await getClip(gesture);
      if (source.current !== target || !allowsMotion()) return;
      // A new local URL gives this instance its own timeline, even with several copies on screen.
      const previousUrl = activeUrl.current;
      activeUrl.current = URL.createObjectURL(clip);
      target.srcset = activeUrl.current;
      if (previousUrl) URL.revokeObjectURL(previousUrl);
    } catch {
      if (source.current === target) target.srcset = path;
    }
  }

  function handleEnter(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'touch') void replay();
  }

  const picture = <picture aria-hidden="true">
    <source key={gesture} ref={source} media={motionQuery} type="image/webp" srcSet={insideControl ? undefined : path}/>
    <img src="/mascote/pose.webp" alt="" width={64} height={64}
      loading={gesture === 'boas-vindas' ? 'eager' : 'lazy'} decoding="async" draggable={false}/>
  </picture>;
  const className = 'mascot mascot--' + gesture;

  if (insideControl) {
    return <span className={className} aria-hidden="true" onPointerEnter={handleEnter} onClick={replay}>{picture}</span>;
  }
  return <button type="button" className={className} aria-label="Repetir animação do mascote"
    disabled={!motion} onPointerEnter={handleEnter} onClick={replay}>{picture}</button>;
}
