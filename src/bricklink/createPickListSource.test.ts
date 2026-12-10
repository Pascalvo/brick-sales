import { expect, test } from "vitest";

import { createPickListSource } from "./createPickListSource";

const allCredentials = {
  BRICKLINK_CONSUMER_KEY: "consumer-key",
  BRICKLINK_CONSUMER_SECRET: "consumer-secret",
  BRICKLINK_TOKEN: "token",
  BRICKLINK_TOKEN_SECRET: "token-secret",
};

test("uses the sample data when no credentials are set", () => {
  expect(createPickListSource({}).kind).toBe("sample");
});

test("calls BrickLink when all credentials are set", () => {
  expect(createPickListSource(allCredentials).kind).toBe("bricklink");
});

test("uses the sample data when forced, even with credentials", () => {
  const env = { ...allCredentials, BRICKLINK_DATA_SOURCE: "sample" };

  expect(createPickListSource(env).kind).toBe("sample");
});
