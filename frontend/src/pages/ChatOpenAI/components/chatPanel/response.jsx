import React, { useEffect, useState } from "react";
import { Col } from "react-bootstrap";
import Markdown from "./markdown";
import SourcesComponent from "./sourceAndRelate";
import FollowQuestion from "./followQuestion";
import GenerateSQL from "./generateSQL";

export default function Response({ data, setting, setSetting, sendChat, citation, index, taskSelect }) {
  // console.log(data, 'response data', citation)
  const [cl, setCl] = React.useState("markdown_" + parseInt(Math.random() * 100000).toString());
  return (
    <li className="chat-item-start">
      <div className="chat-list-inner " style={{ maxWidth: '90%' }}>
        <div className="ms-3">
          {data?.citation && data?.citation.length > 0 && (
            <Col xl={12}>
              <SourcesComponent sources={data?.citation} data={data} />
            </Col>
          )}
          <div className="main-chat-msg">
            <p className="fs-15 d-flex align-items-center text-muted" style={{ marginLeft: 10, marginBottom: 0 }}>
              <i className="ri-question-answer-line" style={{ fontSize: 18, marginRight: 10 }}></i>
              <strong>Answer - {data.time} </strong>
            </p>
            <p className="mb-0" style={{ position: "relative" }}>
              {/* {data?.citation &&
                <Markdown markdownStr={data.response} citation={citation} cl={cl} data={data} />
              } */}
              {data?.response && (
                <Markdown markdownStr={data.response} citation={citation} cl={cl} data={data} />
              )}
            </p>

          </div>
        </div>
      </div>
    </li>
  );
}
