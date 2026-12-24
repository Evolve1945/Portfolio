type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

const textOf = (node: Node): string => node.value ?? (node.children ?? []).map(textOf).join("");

/** Same rule as GitHub: "Amazon / AWS" becomes "amazon--aws". Notes link to sections this way. */
const slug = (text: string) =>
  text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");

/** Gives every heading of a note an id, so that links to a section have somewhere to land. */
export function headingIds() {
  return (tree: Node) => {
    const used = new Map<string, number>();
    const visit = (node: Node) => {
      if (/^h[1-6]$/.test(node.tagName ?? "")) {
        const base = slug(textOf(node));
        const seen = used.get(base) ?? 0;
        used.set(base, seen + 1);
        node.properties = { ...node.properties, id: seen ? `${base}-${seen}` : base };
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
