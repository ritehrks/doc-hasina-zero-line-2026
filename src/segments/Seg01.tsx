import React from 'react';
import { Sequence } from 'remotion';
import { TIMELINE_SCENES } from '../data/timeline';
import { SceneRenderer } from '../components/SceneRenderer';

export const Seg01: React.FC = () => {
  const scenes = TIMELINE_SCENES.filter((s) => s.segment === 1);
  return (
    <>
      {scenes.map((scene, idx) => (
        <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.durationInFrames} name={`${scene.id} · ${scene.primitive}`}>
          <SceneRenderer scene={scene} sceneIndex={idx} />
        </Sequence>
      ))}
    </>
  );
};
