import Link from "next/link";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import rehypeHeadingIds from "@/lib/heading-ids";

export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeHeadingIds]}
      components={{
        a: ({ href = "", children, node: _node, ...rest }) =>
          href.startsWith("/") ? (
            <Link href={href} {...rest}>
              {children}
            </Link>
          ) : (
            <a href={href} target={href.startsWith("#") ? undefined : "_blank"} rel="noreferrer" {...rest}>
              {children}
            </a>
          ),
        table: ({ node: _node, ...props }) => (
          <div className="overflow-x-auto">
            <table {...props} />
          </div>
        ),
        // eslint-disable-next-line @next/next/no-img-element -- repo images of unknown size, served statically
        img: ({ node: _node, alt = "", ...props }) => <img alt={alt} loading="lazy" {...props} />,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
