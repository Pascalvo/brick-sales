export interface BrickLinkCredentials {
  consumerKey: string;
  consumerSecret: string;
  token: string;
  tokenSecret: string;
}

const ENV_NAME_BY_CREDENTIAL = {
  consumerKey: "BRICKLINK_CONSUMER_KEY",
  consumerSecret: "BRICKLINK_CONSUMER_SECRET",
  token: "BRICKLINK_TOKEN",
  tokenSecret: "BRICKLINK_TOKEN_SECRET",
} as const satisfies Record<keyof BrickLinkCredentials, string>;

type Env = Record<string, string | undefined>;

export class IncompleteCredentialsError extends Error {
  constructor(readonly missingEnvNames: string[]) {
    super(
      `Set all four BrickLink credentials in .env.local, or none to use the sample data. Missing: ${missingEnvNames.join(", ")}.`,
    );
    this.name = "IncompleteCredentialsError";
  }
}

export function readCredentials(env: Env): BrickLinkCredentials | null {
  const entries = Object.entries(ENV_NAME_BY_CREDENTIAL).map(
    ([credential, envName]) => [credential, env[envName]?.trim() ?? ""],
  );
  const missingEnvNames = entries
    .filter(([, value]) => value === "")
    .map(
      ([credential]) =>
        ENV_NAME_BY_CREDENTIAL[credential as keyof BrickLinkCredentials],
    );

  if (missingEnvNames.length === entries.length) {
    return null;
  }
  if (missingEnvNames.length > 0) {
    throw new IncompleteCredentialsError(missingEnvNames);
  }
  return Object.fromEntries(entries) as BrickLinkCredentials;
}
