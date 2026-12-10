import { expect, test } from "vitest";

import { IncompleteCredentialsError, readCredentials } from "./credentials";

test("returns nothing when no credential is set", () => {
  expect(readCredentials({ BRICKLINK_TOKEN: "  " })).toBeNull();
});

test("reads all four credentials", () => {
  expect(
    readCredentials({
      BRICKLINK_CONSUMER_KEY: "consumer-key",
      BRICKLINK_CONSUMER_SECRET: "consumer-secret",
      BRICKLINK_TOKEN: "token",
      BRICKLINK_TOKEN_SECRET: " token-secret ",
    }),
  ).toEqual({
    consumerKey: "consumer-key",
    consumerSecret: "consumer-secret",
    token: "token",
    tokenSecret: "token-secret",
  });
});

test("names the missing credentials when only some are set", () => {
  const readPartial = () =>
    readCredentials({
      BRICKLINK_CONSUMER_KEY: "consumer-key",
      BRICKLINK_TOKEN: "token",
    });

  expect(readPartial).toThrow(IncompleteCredentialsError);
  expect(readPartial).toThrow(
    "Missing: BRICKLINK_CONSUMER_SECRET, BRICKLINK_TOKEN_SECRET.",
  );
});
