export const themeValues = ["system", "light", "dark"] as const;
export const textSizeValues = ["small", "medium", "large"] as const;

export type Theme = (typeof themeValues)[number];
export type TextSize = (typeof textSizeValues)[number];
