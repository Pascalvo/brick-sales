const HTML_ENTITY = /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi;

const CHARACTER_BY_ENTITY_NAME = new Map([
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["apos", "'"],
  ["nbsp", " "],
]);

const MAX_CODE_POINT = 0x10ffff;

export function decodeHtmlEntities(text: string): string {
  return text.replace(
    HTML_ENTITY,
    (
      entity: string,
      decimal: string | undefined,
      hex: string | undefined,
      name: string | undefined,
    ) => {
      if (decimal !== undefined) {
        return characterAt(Number.parseInt(decimal, 10)) ?? entity;
      }
      if (hex !== undefined) {
        return characterAt(Number.parseInt(hex, 16)) ?? entity;
      }
      return CHARACTER_BY_ENTITY_NAME.get(name ?? "") ?? entity;
    },
  );
}

function characterAt(codePoint: number): string | undefined {
  return codePoint <= MAX_CODE_POINT
    ? String.fromCodePoint(codePoint)
    : undefined;
}
