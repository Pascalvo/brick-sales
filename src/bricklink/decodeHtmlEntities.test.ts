import { expect, test } from "vitest";

import { decodeHtmlEntities } from "./decodeHtmlEntities";

test("decodes the numeric entities BrickLink puts in part names", () => {
  expect(
    decodeHtmlEntities(
      "Minifigure, Weapon Sword, Shamshir / Katana &#40;Square Guard&#41;",
    ),
  ).toBe("Minifigure, Weapon Sword, Shamshir / Katana (Square Guard)");
  expect(decodeHtmlEntities("Katana &#x28;Square Guard&#x29;")).toBe(
    "Katana (Square Guard)",
  );
  expect(decodeHtmlEntities("Brick 1 x 2 with &#39;LEGO&#39;")).toBe(
    "Brick 1 x 2 with 'LEGO'",
  );
});

test("decodes the named entities for markup characters", () => {
  expect(decodeHtmlEntities("Bin A &amp; B &lt;top&gt; &quot;left&quot;")).toBe(
    'Bin A & B <top> "left"',
  );
});

test("decodes once, so an encoded ampersand stays an ampersand", () => {
  expect(decodeHtmlEntities("&amp;#40;")).toBe("&#40;");
});

test("leaves text that only looks like an entity alone", () => {
  expect(decodeHtmlEntities("A & B, &constructor; &unknown; &#1114112;")).toBe(
    "A & B, &constructor; &unknown; &#1114112;",
  );
});
