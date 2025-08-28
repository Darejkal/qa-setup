import React from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import "../styles.scss";

export default function Markdown({ markdownStr, citation, cl = "" }) {
  const linkRenderer = (props) => {
    return (
      <a
        role="button"
        href={props.href}
        target="_blank"
        rel="noreferrer"
        style={{ color: "hsl(210,77%,46%)" }}
        title={props.href}
      >
        {props.children}
      </a>
    );
  };

  const processedMarkdownStr = citation
    ? markdownStr.replace(/\[(\d+)\]/g, (match, index) => {
        const citationIndex = parseInt(index, 10) - 1;
        if (citation && citation[citationIndex]) {
          return `<a href="${citation[citationIndex]}" target="_blank" style="color: hsl(210,77%,46%)">[${index}]</a>`;
        }
        return match;
      })
    : markdownStr;

  return (
    <ReactMarkdown
      className={`${cl} markdown-content`}
      rehypePlugins={[rehypeRaw]}
      components={{
        table: ({ children }) => (
          <div style={{ padding: '0px' }}>
            <table>{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead>{children}</thead>,
        tbody: ({ children }) => <tbody style={{ backgroundColor: 'white' }}>{children}</tbody>,
        tr: ({ children }) => <tr style={{ border: '1px solid' }}>{children}</tr>,
        th: ({ children }) => <th style={{ border: '1px solid', padding: '5px' }}>{children}</th>,
        td: ({ children }) => <td style={{ border: '1px solid', padding: '5px' }}>{children}</td>,
        a: linkRenderer,
      }}
    >
      {processedMarkdownStr}
    </ReactMarkdown>
  );
}
