import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';

interface TactileCompositorProps {
  polarity: 'obsidian' | 'newsprint';
}

export const TactileCompositor: React.FC<TactileCompositorProps> = ({ polarity }) => {
  const frame = useCurrentFrame();
  const grainIndex = Math.floor(frame / 3) % 8;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 35 }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('textures/cotton_paper_512.png')})`, backgroundRepeat: 'repeat', mixBlendMode: 'hard-light', opacity: polarity === 'newsprint' ? 0.14 : 0.06 }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${staticFile(`textures/grain_${grainIndex}.png`)})`, backgroundRepeat: 'repeat', mixBlendMode: 'overlay', opacity: 0.055 }} />
      <Img src={staticFile('textures/vignette_1920x1080.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: polarity === 'obsidian' ? 0.85 : 0.35 }} />
    </div>
  );
};
