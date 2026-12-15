import { useEffect, useRef, useState } from 'react';

// Keep Telegram's 64-bit IDs as strings. Vite emits separate files so a product
// only downloads the artwork it uses, even when the same emoji occurs many times.
const files = import.meta.glob('../../assets/telegram-emoji/*.{tgs,webm,webp}', {
  eager: true, import: 'default', query: '?url&no-inline',
});
const assets = new Map(Object.entries(files).map(([path, url]) => {
  const [id, type] = path.split('/').pop().split('.');
  return [id, { type, url }];
}));
const animations = new Map();

async function readSticker(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Emoji unavailable');
  const json = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(json).text();
}

function Sticker({ url, onError }) {
  const container = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let player;
    if (!animations.has(url)) animations.set(url, readSticker(url));
    Promise.all([
      import('lottie-web/build/player/lottie_light_canvas'),
      animations.get(url),
    ]).then(([{ default: lottie }, json]) => {
      if (cancelled) return;
      // Lottie mutates the data during playback. Each instance needs its own copy.
      player = lottie.loadAnimation({
        container: container.current,
        renderer: 'canvas',
        animationData: JSON.parse(json),
        loop: true,
        autoplay: true,
        rendererSettings: { dpr: Math.max(2, window.devicePixelRatio) },
      });
      player.addEventListener('data_failed', () => onError(true));
      player.addEventListener('error', () => onError(true));
    }).catch(() => {
      animations.delete(url);
      if (!cancelled) onError(true);
    });
    return () => {
      cancelled = true;
      player?.destroy();
    };
  }, [url, onError]);

  return <span className="telegram-emoji__sticker" ref={container} />;
}

export default function TelegramEmoji({ id, fallback, animate }) {
  const asset = assets.get(id);
  const [failed, setFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const play = animate && !failed;
  const label = fallback || 'Emoji';
  const still = asset?.type === 'webp' ? asset.url : `https://bunnytoolsbot.tech/emoji/${id}`;

  return (
    <span className="telegram-emoji" role="img" aria-label={label} data-emoji-id={id}>
      {animate == null ? label : play && asset?.type === 'tgs' ? (
        <Sticker url={asset.url} onError={setFailed} />
      ) : play && asset?.type === 'webm' ? (
        <video src={asset.url} autoPlay playsInline muted loop onError={() => setFailed(true)} />
      ) : imageFailed ? label : (
        <img src={still} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />
      )}
    </span>
  );
}
