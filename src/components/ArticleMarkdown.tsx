import ReactMarkdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";

import { sgfHasDetails, sgfHasInfo, sgfSource } from "@utils";

import { GoBoardViewer } from "./GoBoardViewer";

// Images may come from our own uploads or from https sites; nothing else.
function isAllowedImage(src: string): boolean {
  return src.startsWith("/api/images/") || src.startsWith("https://");
}

// A fenced ```sgf block shows the Go viewer. Pass through anything else.
function codeLanguage(node: unknown): string | undefined {
  const child = (node as { props?: { className?: string } } | undefined)?.props;
  return child?.className?.match(/language-(\w+)/)?.[1];
}

function createComponents(boards: boolean): Components {
  return {
    pre: ({ children }) => {
      if (boards && codeLanguage(children) === "sgf") {
        const props = (children as { props: { children?: unknown } }).props;
        const raw = String(props.children ?? "");
        const source = sgfSource(raw);
        return source ? (
          <GoBoardViewer
            sgf={source}
            info={sgfHasInfo(raw)}
            details={sgfHasDetails(raw)}
          />
        ) : (
          <p className="mb-4 text-sm text-red-700">SGF inválido.</p>
        );
      }
      return (
        <pre className="mb-4 overflow-x-auto rounded-lg bg-black/5 p-3 text-sm">
          {children}
        </pre>
      );
    },
    a: ({ href, children }) => (
      <a
        href={href}
        {...(href?.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        className="underline underline-offset-2"
      >
        {children}
      </a>
    ),
    img: ({ src, alt }) =>
      typeof src === "string" && isAllowedImage(src) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? ""}
          loading="lazy"
          className="my-2 h-auto max-w-full rounded-xl"
        />
      ) : null,
    p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
    h2: ({ children }) => (
      <h2 className="mt-6 mb-2 text-2xl font-bold text-black">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-4 mb-2 text-xl font-semibold text-black">{children}</h3>
    ),
    ul: ({ children }) => <ul className="mb-4 list-disc pl-6">{children}</ul>,
    ol: ({ children }) => (
      <ol className="mb-4 list-decimal pl-6">{children}</ol>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mb-4 border-l-4 border-black/15 pl-4 text-black/70">
        {children}
      </blockquote>
    ),
  };
}

// Article bodies and comments are Markdown, as on neofanaro.io. Raw HTML is
// not rendered (react-markdown's default), so content can't inject markup.
export function ArticleMarkdown({
  content,
  className = "",
  boards = true,
}: {
  content: string;
  className?: string;
  // Go boards (```sgf blocks) are for articles; comments and profiles turn them off.
  boards?: boolean;
}) {
  return (
    <div className={`text-justify hyphens-auto ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkBreaks]}
        components={createComponents(boards)}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
