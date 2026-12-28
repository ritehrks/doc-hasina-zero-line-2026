import React from 'react';
import { AbsoluteFill, Sequence, interpolate, staticFile } from 'remotion';
import { Audio } from '@remotion/media';
import { FEATURED_CLIP_WINDOWS, TOTAL_DURATION_FRAMES } from './data/timeline';
import sfxData from './data/sfx_cues.json';
import { Seg01 } from './segments/Seg01';
import { Seg02 } from './segments/Seg02';
import { Seg03 } from './segments/Seg03';
import { Seg04 } from './segments/Seg04';
import { COLORS } from './theme/tokens';

interface SfxCue {
  sceneId: string;
  sfx: string;
  frame: number;
  volume: number;
  playbackRate: number;
}

const SFX_CUES: SfxCue[] = (sfxData as { cues: SfxCue[] }).cues;

export const Documentary: React.FC = () => {
  const musicVolume = (f: number) => {
    for (const win of FEATURED_CLIP_WINDOWS) {
      if (f >= win.startFrame - 12 && f <= win.endFrame + 12) {
        return 0.05;
      }
    }
    if (f > TOTAL_DURATION_FRAMES - 180) {
      return interpolate(
        f,
        [TOTAL_DURATION_FRAMES - 180, TOTAL_DURATION_FRAMES - 60, TOTAL_DURATION_FRAMES],
        [0.14, 0.24, 0.0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
    }
    return 0.14;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian.bg }}>
      <Seg01 />
      <Seg02 />
      <Seg03 />
      <Seg04 />
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />
      <Audio src={staticFile('audio/music_score.mp3')} volume={musicVolume} />
      {SFX_CUES.map((cue, idx) => (
        <Sequence key={`${cue.sceneId}-${idx}`} from={cue.frame} durationInFrames={60}>
          <Audio
            src={staticFile(`audio/sfx/${cue.sfx}.wav`)}
            volume={cue.volume}
            playbackRate={cue.playbackRate}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
