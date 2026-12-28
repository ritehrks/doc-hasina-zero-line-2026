import React from 'react';
import { useCurrentFrame } from 'remotion';
import { TimelineScene } from '../data/timeline';
import { KineticCameraRig } from './KineticCameraRig';
import { TactileCompositor } from './TactileCompositor';
import { StudioFrameHUD } from './StudioFrameHUD';
import { EnglishSubtitles } from './EnglishSubtitles';
import { ArchivalPhotoPrimitive, ArchivalVideoPrimitive, FilmstripRollPrimitive, StylizedIllustrationPrimitive } from './MediaPrimitives';
import { DocumentCardPrimitive, MultiCardComparisonPrimitive, RedStringBoardPrimitive } from './EvidencePrimitives';
import { KineticEditorialPrimitive, MapMotionPrimitive } from './MapAndKineticPrimitives';

interface SceneRendererProps {
  scene: TimelineScene;
  sceneIndex: number;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({ scene, sceneIndex }) => {
  const localFrame = useCurrentFrame();

  const renderPrimitive = () => {
    switch (scene.primitive) {
      case 'ArchivalVideoFrame':
      case 'ArchivalTVFrame':
        return <ArchivalVideoPrimitive scene={scene} sceneIndex={sceneIndex} />;
      case 'ArchivalPhotoCard':
      case 'FreezeFrameSpotlight':
        return <ArchivalPhotoPrimitive scene={scene} sceneIndex={sceneIndex} />;
      case 'StylizedIllustrationBeat':
        return <StylizedIllustrationPrimitive scene={scene} sceneIndex={sceneIndex} />;
      case 'FilmstripRollFrame':
        return <FilmstripRollPrimitive scene={scene} sceneIndex={sceneIndex} />;
      case 'RedStringEvidenceBoard':
        return <RedStringBoardPrimitive scene={scene} sceneIndex={sceneIndex} />;
      case 'TiltedNewspaperDOF':
      case 'DossierProfileCard':
      case 'ManilaCaseFolder':
      case 'SocialPostSpotlight':
      case 'ChatEvidenceLog':
        return <DocumentCardPrimitive scene={scene} sceneIndex={sceneIndex} />;
      case 'EvidenceTriptych':
      case 'SplitComparisonBoard':
      case 'TabletopCardDeck':
        return <MultiCardComparisonPrimitive scene={scene} sceneIndex={sceneIndex} />;
      case 'ParabolicArcMap':
      case 'EditorialMapPath':
      case 'MapCircularPortal':
        return <MapMotionPrimitive scene={scene} sceneIndex={sceneIndex} />;
      default:
        return <KineticEditorialPrimitive scene={scene} sceneIndex={sceneIndex} />;
    }
  };

  return (
    <div style={{ position: 'relative', width: 1920, height: 1080, overflow: 'hidden' }}>
      <KineticCameraRig durationInFrames={scene.durationInFrames} subBeatFrames={scene.subBeatFrames} transitionType={scene.transitionType} polarity={scene.polarity} sceneIndex={sceneIndex}>
        {renderPrimitive()}
      </KineticCameraRig>
      <TactileCompositor polarity={scene.polarity} />
      <StudioFrameHUD contextStamp={scene.contextStamp} sourceTag={scene.sourceTag} polarity={scene.polarity} sceneLocalFrame={localFrame} />
      <EnglishSubtitles lines={scene.englishSub} sceneLocalFrame={localFrame} durationInFrames={scene.durationInFrames} />
    </div>
  );
};
