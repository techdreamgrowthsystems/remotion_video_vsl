import React from "react";
import { Composition } from "remotion";
import { VSL } from "./VSL";
import {
  FPS,
  HEIGHT,
  TOTAL_FRAMES,
  WIDTH,
} from "./constants";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Main 2-minute VSL — Script A "The $47K You Can't See" */}
      <Composition
        id="VSL"
        component={VSL}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
