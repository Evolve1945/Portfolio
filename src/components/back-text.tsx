/** Giant faint words behind a coloured band. The band needs `relative isolate`. */
export function BackText({ text, lines = 1 }: { text: string; lines?: number }) {
  // Each line starts further into the sentence, as if it had been cut out of a longer text.
  const words = text.replace(/ — /g, ", ").split(" ");
  return (
    <div className="back-text" aria-hidden>
      {Array.from({ length: lines }, (_, i) => {
        const from = (i * 5 + 2) % words.length;
        return <span key={i}>{[...words.slice(from), ...words, ...words].join(" ").slice(0, 60)}</span>;
      })}
    </div>
  );
}
