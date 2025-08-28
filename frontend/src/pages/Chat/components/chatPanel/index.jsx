import React, { Fragment, useEffect, useRef } from "react";
import Query from "./query";
import Response from "./response";
import InputQuery from "./inputQuery";
import Loading from "./loading";
import "../styles.scss";

export default function ChatPanel({sendChat, setting, setSetting, chatData, widthChat, isShowLoading, taskSelect,statusText}) {
  const tmpPositionRef = useRef();
  useEffect(() => {
    if (tmpPositionRef.current) {
      tmpPositionRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [chatData]);

  return (
    <Fragment>
      <div className="chat-content" style={{ width: `calc(100% - ${widthChat - 10}px)`, padding: "16px" }}>
        <ul className="list-unstyled chat-content" style={{ width: `100%`, padding: "16px", overflowY: "auto" }}>
          {chatData.map((item, index) => {
            if (item.query) {
              return <Query key={`li-query-${index}`} data={item} />;
            }
            if (typeof item.response === "string") {
              return (
                <div key={`li-response-${index}`}>
                  <Response
                    // key={`li-response-${index}`}
                    data={item}
                    setting={setting}
                    setSetting={setSetting}
                    sendChat={sendChat}
                    citation={item.citation}
                    taskSelect={taskSelect}
                  />
                </div>
              );
            }
          })}
          <Loading isShow={isShowLoading} statusText={statusText}/>
          <div ref={tmpPositionRef} />
        </ul>
      </div>
      <InputQuery sendChat={sendChat} widthChat={widthChat} setting={setting} setSetting={setSetting} />
    </Fragment>
  );
}
