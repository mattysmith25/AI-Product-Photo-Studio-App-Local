export enum AspectRatio {
  SQUARE = "1:1 square",
  PORTRAIT = "3:4 portrait",
  LANDSCAPE = "16:9 landscape",
}

export enum LightingStyle {
  STUDIO = "bright studio",
  NATURAL = "soft natural",
  DRAMATIC = "dramatic, high-contrast",
  VIBRANT = "vibrant, colorful",
  MINIMALIST = "minimalist, clean",
}

export enum CameraPerspective {
  FRONT_VIEW = "eye-level front view",
  TOP_DOWN = "top-down flat lay",
  PERSPECTIVE_ANGLE = "dynamic perspective angle",
  MACRO_CLOSEUP = "detailed macro close-up",
}

export interface SelectOption {
    value: string;
    label: string;
}
