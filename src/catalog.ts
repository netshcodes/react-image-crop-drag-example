// A picture is a source image the frame can crop, whether it shipped with the
// page or came off the viewer's disk. The label is its name, its alt text, and
// the alt in the generated snippet, so those three can never disagree.
export type Picture = {
  id: string;
  label: string;
  src: string;
  width: number;
  height: number;
};

// A frame is the fixed box the image is cropped into. Its shape names the box,
// never the source image, so the two rows of controls share no vocabulary.
type Frame = {
  id: string;
  shape: string;
  width: number;
  height: number;
};

const sample = (file: string) => `${import.meta.env.BASE_URL}samples/${file}`;

export const PICTURES: Picture[] = [
  { id: 'poster', label: 'Poster', src: sample('poster-portrait.svg'), width: 900, height: 1350 },
  { id: 'coast', label: 'Coast', src: sample('coast-panorama.svg'), width: 1800, height: 600 },
  { id: 'studio', label: 'Studio', src: sample('studio-square.svg'), width: 1200, height: 1200 }
];

export const UPLOADED_ID = 'uploaded';

export const FRAMES: Frame[] = [
  { id: 'panorama', shape: 'Panorama', width: 720, height: 320 },
  { id: 'square', shape: 'Square', width: 360, height: 360 },
  { id: 'portrait', shape: 'Portrait', width: 320, height: 460 }
];

export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 3;
export const ZOOM_STEP = 0.05;

import { coverSize } from 'react-image-crop-drag';

type Fit = {
  width: number;
  height: number;
  dragX: boolean;
  dragY: boolean;
};

// The component exports the same coverScale it enforces, so the readout below
// the frame states the same rule instead of repeating it.
export function fit(picture: Picture, frame: Frame, zoom: number): Fit {
  const size = coverSize(picture, frame.width, frame.height, zoom);

  return {
    width: size.width,
    height: size.height,
    dragX: size.width > frame.width,
    dragY: size.height > frame.height
  };
}
