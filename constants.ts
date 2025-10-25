import { AspectRatio, CameraPerspective, LightingStyle, SelectOption } from './types';

export const ASPECT_RATIOS: SelectOption[] = [
  { value: AspectRatio.SQUARE, label: 'Square (1:1)' },
  { value: AspectRatio.PORTRAIT, label: 'Portrait (3:4)' },
  { value: AspectRatio.LANDSCAPE, label: 'Landscape (16:9)' },
];

export const LIGHTING_STYLES: SelectOption[] = [
  { value: LightingStyle.STUDIO, label: 'Studio' },
  { value: LightingStyle.NATURAL, label: 'Natural' },
  { value: LightingStyle.DRAMATIC, label: 'Dramatic' },
  { value: LightingStyle.VIBRANT, label: 'Vibrant' },
  { value: LightingStyle.MINIMALIST, label: 'Minimalist' },
];

export const CAMERA_PERSPECTIVES: SelectOption[] = [
  { value: CameraPerspective.FRONT_VIEW, label: 'Front View' },
  { value: CameraPerspective.TOP_DOWN, label: 'Top-Down' },
  { value: CameraPerspective.PERSPECTIVE_ANGLE, label: 'Perspective Angle' },
  { value: CameraPerspective.MACRO_CLOSEUP, label: 'Macro Close-up' },
];
