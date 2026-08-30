/** Extension seam for future validated generative providers. Phase 16 uses no external provider. */
export interface AiTextProvider {
  readonly name: string;
  generate(input: {
    purpose: string;
    untrustedText: string;
    maxCharacters: number;
  }): Promise<string>;
}
export const AI_MODE = "deterministic" as const;
