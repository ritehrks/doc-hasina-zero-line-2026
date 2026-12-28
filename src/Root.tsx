import React from 'react';
import { Composition } from 'remotion';
import { Documentary } from './Documentary';
import { FPS, TOTAL_DURATION_FRAMES } from './data/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ZeroLineDocumentary"
      component={Documentary}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
