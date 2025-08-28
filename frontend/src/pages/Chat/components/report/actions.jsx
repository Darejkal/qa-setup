import React, { useState } from "react";
import { Button, Col } from "react-bootstrap";
import "react-quill/dist/quill.snow.css";
import "./quill.css";
import "../styles.scss";

export default function Actions({ setting, setSetting, sendChat, setSelectArrStr, selectArrStr, width, taskSelect }) {
  const getFocusStr = () => {
    let selection = document.all ? document.selection.createRange().text : document.getSelection();
    document.getElementById("input-select-text").value = selection;
    const textSelect = document.getElementById("input-select-text").value;
    if (!textSelect) {
      return selectArrStr;
    }

    const selectArrStrAfter = [...selectArrStr];
    selectArrStrAfter[selectArrStrAfter.length - 1] = textSelect;
    return selectArrStrAfter;
  };

  const setFocus = () => {
    const arrStr = getFocusStr();
    if (arrStr.length === 0) {
      return "";
    }

    console.log(getFocusStr());
    setSetting({ ...setting, more_context: arrStr });
    setSelectArrStr([]);
  };
  const provideEvident = () => {
    const arrStr = getFocusStr();
    if (arrStr.length == 0) {
      return "";
    }
    const chatStr = "Cung cấp bằng chứng về: " + arrStr[arrStr.length - 1];
    const chatStrDisplay = arrStr[arrStr.length - 1] + ". Bằng chứng?";
    sendChat(chatStr, chatStrDisplay);
    setSelectArrStr([]);
  };
  const relatedLaws = () => {
    const arrStr = getFocusStr();
    if (arrStr.length == 0) {
      return "";
    }
    const chatStr = "Nêu các quy định của Luật liên quan cho mục sau: " + arrStr[arrStr.length - 1];
    const chatStrDisplay = arrStr[arrStr.length - 1] + ". Luật liên quan ?";
    sendChat(chatStr, chatStrDisplay);
    setSelectArrStr([]);
  };
  const subtopics = () => {
    const arrStr = getFocusStr();
    if (arrStr.length == 0) {
      return "";
    }
    const chatStr = "Đề xuất danh sách các mục con cho mục sau: " + arrStr[arrStr.length - 1];
    const chatStrDisplay = arrStr[arrStr.length - 1] + ". Chủ đề con ?";
    sendChat(chatStr, chatStrDisplay);
    setSelectArrStr([]);
  };
  const scenario = () => {
    const arrStr = getFocusStr();
    const chatStr = "Nêu các tình huống xảy ra khi: " + arrStr[arrStr.length - 1];
    const chatStrDisplay = arrStr[arrStr.length - 1] + ". Tình huống ?";
    sendChat(chatStr, chatStrDisplay);
    setSelectArrStr([]);
  };
  const detail = () => {
    const arrStr = getFocusStr();
    const chatStr = "Làm rõ các chi tiết để trả lời các câu hỏi đi kèm trong đoạn sau: " + arrStr[arrStr.length - 1];
    const chatStrDisplay = arrStr[arrStr.length - 1] + ". Làm rõ chi tiết ?";
    sendChat(chatStr, chatStrDisplay);
    setSelectArrStr([]);
  };

  const querySQL = () => {
    console.log("querySQL", getFocusStr());
  };

  if (selectArrStr.length === 0) {
    return null;
  }

  const [showMore, setShowMore] = useState(false);
  

  return (
    <>
      { taskSelect.action.includes('GEN_SQL') ? (
        <div style={{ display: "flex", gap: 5, position: "fixed", bottom: "70px", width: width, justifyContent: "end", right: "20px" }}>
          {/* <Button variant="primary" type="button" className="btn" onClick={querySQL} style={{ marginRight: "5px" }}>
            Execute Code
          </Button> */}
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 5, position: "fixed", bottom: "70px", width: width, justifyContent: "end", right: "20px" }}>
            <Button variant="primary" type="button" className="btn" onClick={setFocus}>
              Set Focus
            </Button>
            <Button variant="primary" type="button" className="btn" onClick={relatedLaws}>
              Related
            </Button>
            <Button variant="light" type="button" className="btn" style={{ position: "relative" }} onClick={() => setShowMore(!showMore)}>
              ...
            </Button>
          </div>
          {showMore && (
            <>
              <Col sm={3} style={{ position: "absolute", bottom: "105px", right: "20px", width: "150px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "5px", width: "100%" }}>
                  <Button variant="primary" type="button" className="btn" onClick={provideEvident} style={{ marginRight: "5px" }}>
                    Evidence
                  </Button>
                  <Button variant="primary" type="button" className="btn" onClick={subtopics} style={{ marginRight: "5px" }}>
                    Subtopics
                  </Button>
                  <Button variant="primary" type="button" className="btn" onClick={scenario} style={{ marginRight: "5px" }}>
                    Scenario
                  </Button>
                  <Button variant="primary" type="button" className="btn" onClick={detail} style={{ marginRight: "5px" }}>
                    Detail
                  </Button>
                </div>
              </Col>
            </>
          )}
        </>
      ) }
    </>
  );
}
