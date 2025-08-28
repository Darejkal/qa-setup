import React, { Fragment, useState, useEffect, useRef } from "react";
import { Modal } from "react-bootstrap";
import dayjs from "dayjs";
import face2 from "assets/images/faces/2.jpg";
import Report from "./components/report";
import ChatPanel from "./components/chatPanel";
import { fetchOpenAIData } from "apis/apiChatOpenAi";
import { getTimezone } from "helpers/timezone";

import ChatServices from "services/chat";
import "./components/styles.scss";
import ControlWindow from "./components/controlWindow"; 
import { settingDefault, convertTextWithMarkdownTables } from "./useSetting";

export default function ChatOPENAI() {
  const [setting, setSetting] = settingDefault();
  const [chatData, setChatDataOrigin] = useState([]);
  const [isShowLoading, setIsShowLoading] = useState(false);
  const [widthReport, setWidthReport] = useState(615);
  const [tmpWidthReport, setTmpWidthReport] = useState(400);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [isMouseDown, setIsMouseDown] = useState(false);  
  const [mouseDownPosX, setMouseDownPosX] = useState(0);
  const tmpPositionRef = useRef();
  const [widthChat, setWidthChat] = useState("");
  const leftPanelRef = useRef(null);
  const rightPanelRef = useRef(null);
  const [statusText, setStatusText] = useState("");

  useEffect(() => {
    setStatusText(() => "");
  }, [isShowLoading]);

  const getCurrentTime = () => {
    const timezone = getTimezone();
    return dayjs().tz(timezone).format("h:m A");
  };

  const getChatFromServer = (page = 1) => {
    ChatServices.getListChat2(page).then((response) => {
      const data = response.data.data;
      const chatData = data.map((item) => item.message);
      chatData.reverse();
      setChatDataOrigin(chatData);
    });
  };

  const sendChat = async (chatStr, chatStrDisplay = null) => {
    setIsShowLoading(true);
    let timeLoad = dayjs();

    if (chatStrDisplay === null) {
      chatStrDisplay = chatStr;
    }

    const userMessage = {
      query: [chatStrDisplay],
      time: getCurrentTime(),
      avata: face2,
      nickName: "You",
      response: "",
      isSearchInternet: setting.internet,
    };
    ChatServices.saveChat2(userMessage);
    setChatDataOrigin((prevChatData) => [...prevChatData, userMessage]);

    try {
      const reader = await fetchOpenAIData(chatStr, true);
      await handleStreamResponse(reader, timeLoad);
    } catch (err) {
      console.error("Error during chat:", err);
    } finally {
      setIsShowLoading(false);
    }
  };

  const handleStreamResponse = async (reader, timeLoad) => {
    setChatDataOrigin((prev) => [
      ...prev,
      {
        query: null,
        time: `${getCurrentTime()} (${(dayjs() - timeLoad) / 1000}s)`,
        avata: face2,
        nickName: "Computer",
        response: "",
      },
    ]);
  
    const decoder = new TextDecoder();
    let raw_response = "";
  
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
  
      const chunk = decoder.decode(value, { stream: true });
  
      const lines = chunk.split("\n").filter((line) => line.trim() !== "");
  
      for (const line of lines) {
        setIsPopupOpen(true);
        if (line.startsWith("data: ")) {
          try {
            const jsonString = line.replace("data: ", "");
            // if (jsonString === "[DONE]") break;
            if (jsonString === "[DONE]") {
              setIsPopupOpen(false);
              setPopupMessage("");
              break;
            }
  
            const json = JSON.parse(jsonString);
            const text = json.choices[0]?.delta?.content || "";
  
            raw_response += text;
            setPopupMessage(raw_response);
            setChatDataOrigin((prev) => {
              const newChatData = [...prev];
              newChatData[newChatData.length - 1] = {
                ...newChatData[newChatData.length - 1],
                response: raw_response,
              };
              
              
              return newChatData;
            });
          } catch (err) {
            console.error("❌ Error parsing stream response:", err);
          }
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
  };
  
  useEffect(() => {
    getChatFromServer();
  }, []);

  useEffect(() => {
    if (tmpPositionRef.current) {
      tmpPositionRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [chatData]);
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
            sendChat={sendChat}
            setting={setting}
            setSetting={setSetting}
            chatData={chatData}
            widthChat={widthReport}
            isShowLoading={isShowLoading}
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
          <Report sendChat={sendChat} setSetting={setSetting} setting={setting} width={widthReport} />
        </div>
      </div>
      
      <ControlWindow
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        title="Answer"
        message={popupMessage}
        isLoading={isShowLoading}
      />
    </Fragment>
  );
}
