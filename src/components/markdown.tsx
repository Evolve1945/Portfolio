"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Link } from "@/i18n/navigation";
import { headingIds } from "@/lib/heading-ids";

// Addresses that only answer on the author's computer, or to a program: shown as text, not as links.
const notForVisitors = /^https?:\/\/(localhost|127\.0\.0\.1|api\.)/;

export function Markdown({ children }: { children: string }) {
  return (
    <div className="note-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[headingIds, [rehypeHighlight, { detect: true, ignoreMissing: true }]]}
        components={{
          a: ({ href = "", title, children }) =>
            notForVisitors.test(href) ? (
              <>{children}</>
            ) : href.startsWith("/") ? (
              // Inside the site, Link keeps the reader's language.
              <Link href={href} title={title}>{children}</Link>
            ) : (
              <a href={href} title={title}>{children}</a>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
