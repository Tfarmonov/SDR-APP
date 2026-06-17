// Template Renderer (spec §3.3.1). Fills {{mustache}} variables from a context
// map, falling back to per-variable fallbacks, then to a humanized placeholder.

export interface TemplateVar {
  name: string;
  source?: string;
  fallback?: string;
}

export function renderTemplate(
  text: string,
  context: Record<string, string>,
  variables: TemplateVar[] = []
): string {
  const fallbackByName: Record<string, string> = {};
  for (const v of variables) if (v.fallback) fallbackByName[v.name] = v.fallback;
  return text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_m, name: string) => {
    if (context[name] != null && context[name] !== "") return context[name];
    if (fallbackByName[name]) return fallbackByName[name];
    return `[${name}]`;
  });
}

export function extractVariables(text: string): string[] {
  const found = new Set<string>();
  for (const m of text.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)) found.add(m[1]);
  return [...found];
}
