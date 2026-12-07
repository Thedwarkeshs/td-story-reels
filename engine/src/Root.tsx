// One composition: Story (scene plates + bubbles + cards + mixed audio). engine/story.py passes the timeline as --props and the repo root as --public-dir.
import React from 'react';
import {Composition} from 'remotion';
import {Story, type StoryTimeline} from './Story';

const fps = 30;

export const Root = () => (
  <Composition id="Story" component={Story} width={1080} height={1920} fps={fps} durationInFrames={90}
    defaultProps={{id: 'S0', style: '2d', duration: 3, beats: []} as StoryTimeline}
    calculateMetadata={({props}) => ({durationInFrames: Math.max(1, Math.round(props.duration * fps))})} />
);
