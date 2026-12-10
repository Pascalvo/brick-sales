import { createBrickLinkSource } from "./bricklinkSource";
import { readCredentials } from "./credentials";
import { createSampleSource } from "./sampleSource";
import type { PickListSource } from "./types";

export const DATA_SOURCE_ENV_NAME = "BRICKLINK_DATA_SOURCE";
export const SAMPLE_DATA_SOURCE = "sample";

export function createPickListSource(
  env: Record<string, string | undefined>,
): PickListSource {
  if (env[DATA_SOURCE_ENV_NAME] === SAMPLE_DATA_SOURCE) {
    return createSampleSource();
  }
  const credentials = readCredentials(env);
  return credentials
    ? createBrickLinkSource(credentials)
    : createSampleSource();
}
