import english from "./messages/en.json";

export type Bahasa = "id" | "en";

const kamus: Readonly<Record<string, string>> = english;

export function normalisasiTeks(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

const polaKalimat = Object.entries(kamus)
  .filter(([source]) => /\{\d+\}/.test(source))
  .sort(
    ([a], [b]) =>
      b.replace(/\{\d+\}/g, "").length - a.replace(/\{\d+\}/g, "").length,
  )
  .map(([source, target]) => {
    const indices: string[] = [];
    const escaped = source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = escaped.replace(
      /\\\{(\d+)\\\}/g,
      (_match, index: string) => {
        indices.push(index);
        return "(.+?)";
      },
    );
    return { pattern: new RegExp(`^${pattern}$`), indices, target };
  });

// Hanya teks UI yang ditandai pemanggil yang diterjemahkan; nilai data tetap utuh.
export function terjemahkanTeks(text: string, bahasa: Bahasa): string {
  if (bahasa === "id") return text;
  const source = normalisasiTeks(text);
  let result = Object.hasOwn(kamus, source) ? kamus[source] : undefined;

  if (result === undefined) {
    for (const { pattern, indices, target } of polaKalimat) {
      const match = pattern.exec(source);
      if (!match) continue;
      const values = Object.fromEntries(
        indices.map((index, i) => [index, match[i + 1] ?? ""]),
      );
      result = target.replace(
        /\{(\d+)\}/g,
        (placeholder, index: string) => values[index] ?? placeholder,
      );
      break;
    }
  }

  if (result === undefined) return text;
  const leading = text.match(/^\s*/)?.[0] ?? "";
  const trailing = text.match(/\s*$/)?.[0] ?? "";
  return `${leading}${result}${trailing}`;
}
