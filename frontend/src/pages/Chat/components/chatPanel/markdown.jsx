import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import "../styles.scss";

// import MetaDataDialog from "./metadataDialog";

export default function Markdown({ markdownStr, citation, cl = "" }) {
  const linkRenderer = (props) => {
    if (!citation) {
      return (
        <a role="button" href={props.href} target="_blank" rel="noreferrer" style={{ color: "hsl(210,77%,46%)" }} title={props.href}>
          {props.children}
        </a>
      );
    }
    let href = props.href;
    const regex = /&index=(\d+)&number=(\d+)/;
    const match = href.match(regex);

    let CD = {};
    if (match) {
      const citationNumber = Number(match[2]) - 1;
      CD = citation[citationNumber];
      const title = CD?.node?.metadata?.filename ?? CD?.node?.metadata?.duong_dan;
      const page = CD?.node?.metadata?.page ?? CD?.node?.metadata?.page;
      // href += `&title=${title}`
      href += `&title=${title}&pageN=${page}`
      return (
        <div style={{ position: "relative", display: "inline-block" }}>
          <a role="button" href={href} target="_blank" rel="noreferrer" className="mark-down-hover" style={{ color: "hsl(210,77%,46%)" }}>
            {props.children}
          </a>
          <div class="mark-down-text">
            <div class="card" style={{ marginBottom: "0px" }}>
              {CD?.node?.metadata?.cite_page && <img class="card-image" src={CD?.node?.metadata?.cite_page} alt="Hình ảnh khi hover" />}

              <a className="fw-semibold fs-14 text-dark mb-1 text-title-truncate" style={{ backgroundColor: "rgb(243, 246, 248)" }}>
                {title}
              </a>
            </div>
          </div>
        </div>
      );
    }

    return (
      <a role="button" href={props.href} target="_blank" rel="noreferrer" style={{ color: "hsl(210,77%,46%)" }} title={props.href}>
        {props.children}
      </a>
    );
  };
  return (
    <>
      <ReactMarkdown
        className={`${cl} markdown-content`}
        rehypePlugins={[rehypeRaw]} 
        components={{
          table: ({ children }) => (
            <div style={{padding: '0px'}}>
              <table>{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead>{children}</thead>
          ),
          tbody: ({ children }) => (
            <tbody style={{ backgroundColor: 'white' }}>{children}</tbody>
          ),
          tr: ({ children }) => <tr style={{border: '1px solid'}}>{children}</tr>,
          th: ({ children }) => <th  style={{border: '1px solid', padding: '5px'}}>{children}</th>,
          td: ({ children }) => <td  style={{border: '1px solid', padding: '5px'}}>{children}</td>,
          a: linkRenderer,
        }}
      >
        {markdownStr}
      </ReactMarkdown>

      {/* <MetaDataDialog isOpen={isOpen} handleClose={() => setIsOpen(false)} data={citationDisplay} /> */}
    </>
  );
}
