import React, {useEffect, useState} from "react";
import { Form } from "react-bootstrap";

export default function InputQuery({ sendChat, widthChat, setting, setSetting }) {
  const [chatStr, setChatStr] = React.useState("");

  const handleSend = () => {
    if (chatStr.length === 0) {
      return;
    }
    sendChat(chatStr);
    setChatStr("");
  };

  const handEnter = (event) => {
    if (event.key === "Enter") {
      handleSend();
    }
  };
  return (
    <div className="chat-footer" style={{width: `calc(100% - ${widthChat - 10}px)`, height: '50px', padding: 0}}>
      <Form.Control
        value={chatStr}
        onKeyDown={handEnter}
        onChange={(e) => setChatStr(e.target.value)}
        className="form-control mx-2"
        placeholder="Type your question here..."
        type="text"
        style={{ backgroundColor: '#f4f4f4', width: `calc(100% - 60px)` }} 
      />
      <button onClick={() => handleSend()} aria-label="anchor" className="btn btn-primary btn-icon btn-send">
        <i className="ri-send-plane-2-line"></i>
      </button>
    </div>
  );
}
