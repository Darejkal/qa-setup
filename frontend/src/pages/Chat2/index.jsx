import React, { Fragment, useState, useEffect, useRef } from "react";
import { Modal } from "react-bootstrap";
import dayjs from "dayjs";
import face2 from "assets/images/faces/2.jpg";
import Report from "./components/report";
import Header from "./components/header";
import ChatPanel from "./components/chatPanel";
import { fetchSonarData } from "apis/apiChat2";
import { getTimezone } from "helpers/timezone";

import ChatServices from "services/chat";
import "./components/styles.scss";
import { settingDefault, convertTextWithMarkdownTables } from "./useSetting";
import { isGenerateSQL } from "./function";
import { Exception } from "sass";
function titleCase(str) {
  return str.toLowerCase().split(' ').map(word =>
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
const getCurrentTime = () => {
  const timezone = getTimezone();
  const formattedTime = dayjs().tz(timezone).format("h:m A");
  return formattedTime;
};

export default function Chat() {
  const [setting, setSetting] = settingDefault();

  const [chatData, setChatDataOrigin] = useState([]);
  const [isShowLoading, setIsShowLoading] = useState(false);
  const [widthReport, setWidthReport] = React.useState(615);
  const [tmpWidthReport, setTmpWidthReport] = React.useState(400);
  const [isMouseDown, setIsMouseDown] = React.useState(false);
  const [mouseDownPosX, setMouseDownPosX] = React.useState(0);
  const [statusText, setStatusText] = React.useState("");
  const [KBSelect, setKBSelect] = React.useState({});
  const [taskSelect, setTaskSelect] = React.useState({});
  const tmpPositionRef = useRef();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  useEffect(() => {
    if (isShowLoading) {
      setIsPopupOpen(true);
    }
  }, [isShowLoading]);

  useEffect(() => {
    setStatusText(() => "")
  }, [isShowLoading])
  const getChatFromServer = (page = 1) => {
    // if (!KBSelect.id) {
    //   return;
    // }
    ChatServices.getListChat2(page).then((response) => {
      const data = response.data.data;
      const chatData = data.map((item) => {
        return item.message;
      });
      chatData.reverse();
      setChatDataOrigin(chatData);
    });
  };

  const sendChat = async (chatStr, chatStrDisplay = null) => {
    // this function it work but not stream support
    setIsShowLoading(true);
    if (chatStrDisplay === null) {
      chatStrDisplay = chatStr;
    }
    const q = {
      query: [chatStrDisplay],
      time: getCurrentTime(),
      avata: face2,
      nickName: "You",
      response: "",
      isSearchInternet: setting.internet,
    };
    ChatServices.saveChat2(q);

    let newChatData = [];
    let timeLoad = dayjs();
    if (chatData.length == 0) {
      newChatData = [q];
    } else {
      const lastEl = chatData[chatData.length - 1];
      if (lastEl.query !== null) {
        newChatData = [...chatData];
        newChatData[chatData.length - 1].query = [...lastEl.query, chatStrDisplay];
      } else {
        newChatData = [...chatData, q];
      }
    }
    setChatDataOrigin(newChatData);
    try {
      const response = await fetchSonarData(chatStr);
      setResponse1(newChatData, response);
    } catch (err) {
      setIsShowLoading(false);
      console.error("Unexpected error during sent chat:", err);
    }
  };
  const sendChat2 = async (chatStr, chatStrDisplay = null) => {
    setIsShowLoading(true);
    let timeLoad = dayjs();
    if (chatStrDisplay === null) {
      chatStrDisplay = chatStr;
    }

    const q = {
      query: [chatStrDisplay],
      time: getCurrentTime(),
      avata: face2,
      nickName: "You",
      response: "",
      isSearchInternet: setting.internet,
    };
    ChatServices.saveChat2(q);
    setChatDataOrigin((prevChatData) => [...prevChatData, q]);

    try {

      const reader = await fetchSonarData(chatStr, true);
      await handleStreamResponse(reader, timeLoad);

    } catch (err) {
      console.error("Error during chat:", err);
    } finally {
      setIsShowLoading(false);
    }
  };

  const handleStreamResponse = async (res, timeLoad) => {
    setChatDataOrigin((prev) => [
      ...prev,
      {
        query: null,
        time: `${getCurrentTime()} (${(dayjs() - timeLoad) / 1000}s)`,
        avata: face2,
        nickName: "Computer",
        response: "",
        is_loading_follow_questions: true,
        citation: res.citations ?? [],
      },
    ]);

    const decoder = new TextDecoder();
    let buffer = "";
    let citations = [];
    setIsPopupOpen(true);
    let raw_response = "";
    while (true) {
      const { value, done } = await res.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      let lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        try {
          if (!line.trim() || !line.startsWith("data: ")) continue;
          const jsonString = line.replace(/^data: /, "");
          const json = JSON.parse(jsonString);
          if (json.choices?.[0]?.message?.content) {
            raw_response += json.choices[0]?.delta?.content;
            setChatDataOrigin((prev) => {
              const last = prev[prev.length - 1];
              last.response = convertTextWithMarkdownTables(raw_response);
              setPopupMessage(last.response);
              return [...prev.slice(0, -1), { ...last }];
            });
          }
          if (json.citations) {
            citations = json.citations;
            setChatDataOrigin((prev) => {
              const last = prev[prev.length - 1];
              last.citation = citations;
              return [...prev.slice(0, -1), { ...last }];
            });
          }
        } catch (e) {
          console.warn("Error parsing JSON:", e, line);
        }
      }
    }
    setChatDataOrigin((prev) => {
      const lastChatEntry = prev[prev.length - 1];
      if (lastChatEntry) {
        ChatServices.saveChat2(lastChatEntry);
      }
      return prev;
    });
    setTimeout(() => {
      setIsPopupOpen(false);
      setPopupMessage("");
    }, 500);
    setIsShowLoading(false);
  };

  const setResponse1 = (oldChatData, res) => {
    const responseText = res?.choices?.[0]?.message?.content || "No response";
    const citations = res?.citations ?? [];
    const newChatEntry = {
      query: null,
      time: getCurrentTime(),
      avata: face2,
      nickName: "Computer",
      response: convertTextWithMarkdownTables(responseText),
      citation: citations ?? [],
    };

    setChatDataOrigin([...oldChatData, newChatEntry]);
    ChatServices.saveChat2(newChatEntry);
    setIsShowLoading(false);
  };

  useEffect(() => {
    if (tmpPositionRef.current) {
      tmpPositionRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [chatData]);

  const [widthChat, setWidthChat] = useState("");

  const leftPanelRef = useRef(null);
  const rightPanelRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      const leftPanelWidth = leftPanelRef.current?.offsetWidth || 350;
      const rightPanelWidth = rightPanelRef.current?.offsetWidth || 0;
      if (!setting.isOpenRightPanel) {
        rightPanelRef.current.style.display = "none";
        setWidthChat(window.innerWidth - leftPanelWidth);
      } else if (setting.isOpenLeftPanel && setting.isOpenRightPanel) {
        setWidthChat(window.innerWidth - leftPanelWidth - rightPanelWidth);
      } else {
        rightPanelRef.current.style.display = "block";
        setWidthChat(window.innerWidth - widthReport);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [setting, widthReport, window.innerWidth]);

  useEffect(() => {
    getChatFromServer();
  }, []);
  return (
    <Fragment>
      <div
        className="main-chart-wrapper p-2 gap-2 d-lg-flex"
        onMouseMove={(e) => {
          if (!isMouseDown) {
            return false;
          }
          const dx = e.clientX - mouseDownPosX;
          setWidthReport(tmpWidthReport - dx);
        }}
        onMouseUp={(e) => {
          setIsMouseDown(false);
        }}
      >
        <div className="main-chat-area border" style={{ height: "calc(100vh - 5rem)" }}>
          <ChatPanel
            sendChat={sendChat2}
            setting={setting}
            setSetting={setSetting}
            chatData={chatData}
            widthChat={widthReport}
            isShowLoading={isShowLoading}
            taskSelect={taskSelect}
            statusText={statusText}
          />
        </div>
        <div id="right_panel" ref={rightPanelRef} style={{ width: widthReport + "px" }}>
          <div
            id="drag"
            onMouseDown={(e) => {
              setTmpWidthReport(widthReport);
              setMouseDownPosX(e.clientX);
              setIsMouseDown(true);
            }}
          ></div>
          <Report
            sendChat={sendChat2}
            setSetting={setSetting}
            setting={setting}
            width={widthReport}
          />
        </div>
      </div>
      <Modal size="md" show={isPopupOpen} onHide={() => setIsPopupOpen(false)}
        aria-labelledby="example-modal-sizes-title-sm">
        <Modal.Header closeButton>
          <Modal.Title as="h6" id="example-modal-sizes-title-sm">
            Answer
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>{ popupMessage}</Modal.Body>
      </Modal>
    </Fragment>
  );
}
