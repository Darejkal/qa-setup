import React, { Fragment, useState, useEffect, useRef } from "react";
import { Modal } from "react-bootstrap";
import dayjs from "dayjs";
import face2 from "assets/images/faces/2.jpg";
import Report from "./components/report";
import Header from "./components/header";
import ChatPanel from "./components/chatPanel";
import { getTimezone } from "helpers/timezone";
import { settingDefault, convertTextWithMarkdownTables } from "./useSetting";
import { titleCase, sleep, getCurrentTime } from "./utils";
import { getTaskValue, stripHtmlTags } from "./function";
import ChatServices from "services/chat";
import useChatWidth from "./useChatWidth";

import "./components/styles.scss";
import "./styles.scss"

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
  const { widthChat, leftPanelRef, rightPanelRef } = useChatWidth(setting, widthReport);

  const [isPopupOpen, setIsPopupOpen] = React.useState(false);
  const [popupContent, setPopupContent] = React.useState("");
  const [stageContent, setStageContent] = React.useState([]);

  const tmpPositionRef = useRef();
  useEffect(() => {
    setStatusText(() => "")
  }, [isShowLoading])
  const getChatFromServer = (page = 1) => {
    if (!KBSelect.id) {
      return;
    }
    ChatServices.getListChat(KBSelect, page).then((response) => {
      const data = response.data.data;
      const chatData = data.map((item) => {
        return item.message;
      });
      chatData.reverse();
      setChatDataOrigin(chatData);
    });
  };

  const sendChat = (chatStr, chatStrDisplay = null) => {
    setIsShowLoading(true);
    if (typeof chatStr === 'object') {
      GenerateSQL();
      return;
    }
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
    ChatServices.saveChat(q, KBSelect);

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
      ChatServices.postChat(chatStr, setting, chatData, KBSelect)
        .then((response) => {
          if (getTaskValue(taskSelect)==="SQL") {
            processDAResponse(newChatData, response, timeLoad);
          } else {
            setResponse(newChatData, response.data, timeLoad);
          }
        })
        .catch((error) => {
          console.log("Unexpected error during sent chat:", error);
          setIsShowLoading(false);
        });
    } catch (err) {
      setIsShowLoading(false);
      console.error("Unexpected error during sent chat:", err);
    }
  };
  const GenerateSQL = () => {
    let timeLoad = dayjs();
    try {
      ChatServices.generateSQL(setting, chatData, KBSelect)
        .then((response) => {
          processDAResponse(chatData, response, timeLoad);
        })
        .catch((error) => {
          console.log("Unexpected error during sent chat:", error);
          setIsShowLoading(false);
        });
    }
    catch (err) {
      setIsShowLoading(false);
      console.error("Unexpected error during sent chat:", err);
    }
  };

  const processDAResponse = (oldChatData, res, timeLoad) => {
    if ("getReader" in res.data) { // stream format

      setChatDataOrigin((pre) => [
        ...pre,
        {
          query: null,
          time: `${getCurrentTime()} (${(dayjs() - timeLoad) / 1000}s)`,
          avata: face2,
          nickName: "Computer",
          response: "",
          is_loading_follow_questions: false,
          citation: res.nodes ?? [],
          stages: [],
        },
      ])
      let raw_response = "";
      let last_state = "";

      let full_response_parts = [];
      let state_order = [];
      let response_map = {};
      let raw_response_map = {};

      let bufferedLines = [];
      
      const consumeLine = (line) => {
        try {
          let obj = JSON.parse(line);
          let state_text = titleCase(obj.state);
          const state = titleCase(obj.state || "");
          const response = obj.metadata?.response || '';

          if (!state_order.includes(state)) {
            state_order.push(state);
            response_map[state] = [];
            raw_response_map[state] = "";
          }

          if (response) {
            raw_response_map[state] += response;
            response_map[state].push(response);
            full_response_parts.push(response);
          }

          const combinedResponses = state_order.map((s) => ({
            state: s,
            response: raw_response_map[s] || "",
          }));
          setStageContent(combinedResponses);

          if ("response" in obj.metadata) {
            setChatDataOrigin((prev) => {
              const last = prev[prev.length - 1];
              raw_response += obj.metadata.response;
              last.response = convertTextWithMarkdownTables(raw_response);
              last.stages = combinedResponses;
              last_state = obj.state;
              return [...prev.slice(0, -1), { ...last }];
            });
          }
          // setStatusText(titleCase(obj?.state ?? ""));
          setStatusText((prev) => {
            const newStatus = titleCase(obj?.state ?? "");
            return prev !== newStatus ? newStatus : prev;
          });
        } catch (e) {
          console.warn(e);
        }
      };
      (
        async () => {
          const reader = res.data.getReader();
          const decoder = new TextDecoder();
          let { value, done } = await reader.read();
          let buffer = '';
          while (!done) {
            buffer += decoder.decode(value, { stream: true });
            let splitLines = buffer.split('\n');
            buffer = splitLines.pop();

            for (const line of splitLines) {
              consumeLine(line);
              await sleep(0.1);
            }

            ({ value, done } = await reader.read());
          }
          if (buffer) {
            consumeLine(buffer);
            await sleep(0.1);
          }
          await sleep(0.1);
          setChatDataOrigin((prev) => {
            const last = prev[prev.length - 1];
    
            const finalStages = state_order.map((s) => ({
              state: s,
              response: raw_response_map[s] || "",
            }));
    
            setStageContent(finalStages);
            let finalResponse = "";
            for (let i = finalStages.length - 1; i >= 0; i--) {
              const clean = stripHtmlTags(finalStages[i].response);
              if (clean.trim()) {
                finalResponse = finalStages[i].response;
                break;
              }
            }
    
            const updatedLast = {
              ...last,
              response: convertTextWithMarkdownTables(finalResponse),
              stages: finalStages,
            };
    
            ChatServices.saveChat(updatedLast, KBSelect);
            return [...prev.slice(0, -1), updatedLast];
          });
    
          // setStatusText(titleCase(state_order[state_order.length - 1] || ""));
          setStatusText((prev) => {
            const newStatus = titleCase(state_order[state_order.length - 1] || "");
            return prev !== newStatus ? newStatus : prev;
          });
          setIsShowLoading(false);
        }
      )().catch((e) => {
        setIsShowLoading(false);
      })

    } else {
      // not stream format.
      const response = res.data.response;
      if (!response) {
        setIsShowLoading(false);
        return;
      }
      setTimeout(() => {
        setIsPopupOpen(false);
      }, 5000)
      const lastEL = {
        query: null,
        time: `${getCurrentTime()} (${(dayjs() - timeLoad) / 1000}s)`,
        avata: face2,
        nickName: "Computer",
        response: convertTextWithMarkdownTables(response),
        is_loading_follow_questions: false,
        can_generate_sql: res.data.can_generate_sql,
        citation: [],
        stageContent: stageContent ?? [],
      }
      const newChatData = [
        ...oldChatData,
        lastEL,
      ];
      setChatDataOrigin(newChatData);
      ChatServices.saveChat(lastEL, KBSelect);
      setIsShowLoading(false);
    }
  };

  const setResponse = (c, res, timeLoad) => {
    if ("getReader" in res) {
      setChatDataOrigin((prev) => [
        ...prev,
        {
          query: null,
          time: `${getCurrentTime()} (${(dayjs() - timeLoad) / 1000}s)`,
          avata: face2,
          nickName: "Computer",
          response: "",
          is_loading_follow_questions: true,
          citation: res.nodes ?? [],
          stages: [],
        },
      ]);
      let raw_response = "";
      let state_display_list = [];
      let state_text_list = [];
      let full_response_parts = [];
      let state_order = [];
      let response_map = {};
      let raw_response_map = {};
      let last_state = "";
      const consumeLine = (line) => {
        try {
          let obj = JSON.parse(line);
          let state_text = titleCase(obj.state);
          const state = titleCase(obj.state || "");

          const response = obj.metadata?.response || '';
          if (!state_order.includes(state)) {
            state_order.push(state);
            response_map[state] = [];
            raw_response_map[state] = "";
          }
          if (response) {
            raw_response_map[state] += response;
            response_map[state].push(response);
            full_response_parts.push(response);
          }
          const combinedResponses = state_order.map((s) => ({
            state: s,
            response: raw_response_map[s] || "",
          }));
          setStageContent(combinedResponses);
          setIsPopupOpen(true);
          let index = state_text_list.indexOf(state_text);
          if (index === -1) {
            state_text_list.push(state_text);
            state_display_list.forEach((step, i) => {
              state_display_list[i] = step.replace('active', '');
            });
            state_display_list.push(`<div class="step active"><span>${state_text}</span></div>`);
          } else {
            state_display_list[index] = `<div class="step active"><span>${state_text}</span></div>`;
          }

          if ("response" in obj["metadata"]) {
            setChatDataOrigin((prev) => {
              const last = prev[prev.length - 1];
              raw_response += obj.metadata.response;
              last.response = convertTextWithMarkdownTables(raw_response);
              last.stages = combinedResponses;
              last_state = obj.state;
              return [...prev.slice(0, -1), { ...prev[prev.length - 1] }];
            });
          }
          setStatusText(titleCase(obj?.state ?? ""));
        } catch (e) {
          console.warn("Error parsing line:", e);
        }
      };

      (async () => {
        const reader = res.getReader();
        const decoder = new TextDecoder();
        let { value, done } = await reader.read();
        let buffer = "";

        while (!done) {
          buffer += decoder.decode(value, { stream: true });
          let splitLines = buffer.split("\n");
          buffer = splitLines.pop();
          for (const line of splitLines) {
            consumeLine(line);
            await sleep(0.1);
          }
          ({ value, done } = await reader.read());
        }
        if (buffer) {
          consumeLine(buffer);
        }
        setIsPopupOpen(false);
        setPopupContent('');
        if (!setting.is_follow_questions) {
          ChatServices.saveChat(chatData[chatData.length - 1], KBSelect);
          setIsShowLoading(false);
        } else {
          fetchFollowQuestions();
        }
      })().catch((e) => {
        console.error("Streaming error:", e);
        setIsShowLoading(false);
        setIsPopupOpen(false);
        setPopupContent('');
      });
    } else {
      const response = res.response;
      if (!response) {
        setIsShowLoading(false);
        setIsPopupOpen(false);
        setPopupContent('');
        return;
      }
      setTimeout(() => {
        setIsPopupOpen(false);
        setPopupContent('');
      }, 5000)
      const lastEL = {
        query: null,
        time: `${getCurrentTime()} (${(dayjs() - timeLoad) / 1000}s)`,
        avata: face2,
        nickName: "Computer",
        response: convertTextWithMarkdownTables(response),
        is_loading_follow_questions: true,
        citation: res.nodes ?? [],
        stages: stageContent ?? [],
      };
      const newChatData = [...c, lastEL];
      setChatDataOrigin(newChatData);

      if (!setting.is_follow_questions) {
        ChatServices.saveChat(lastEL, KBSelect);
        setIsShowLoading(false);
      } else {
        fetchFollowQuestions();
      }
    }
  };

  const fetchFollowQuestions = () => {
    try {
      setChatDataOrigin((prev) => {
        const newChatData = [...prev];
        const lastEl = newChatData[newChatData.length - 1];
        if (!lastEl) return prev;
        lastEl.is_loading_follow_questions = true;
        return newChatData;
      });
      ChatServices.getFollowQuestions(chatData)
        .then((response) => {

          setChatDataOrigin((prev) => {
            const newChatData = [...prev];
            const lastEl = newChatData[newChatData.length - 1];
            if (!lastEl) return prev;
            lastEl.is_loading_follow_questions = false;
            lastEl.follow_questions = response.data;
            return newChatData;
          });

          setChatDataOrigin((prev) => {
            const updatedChatData = [...prev];
            const lastChat = updatedChatData[updatedChatData.length - 1];

            if (!lastChat) return prev;

            ChatServices.saveChat(lastChat, KBSelect);

            return updatedChatData;
          });

          setSetting((prev) => ({ ...prev, prefix_index: prev.prefix_index + 1 }));
          setIsShowLoading(false);
        })
    } catch (error) {
      console.error("Unexpected error during follow-up question fetching:", error);
      setIsShowLoading(false);
    }
  };

  useEffect(() => {
    if (tmpPositionRef.current) {
      tmpPositionRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [chatData]);

  useEffect(() => {
    getChatFromServer();
  }, []);
  useEffect(() => {
    if (KBSelect.id) {
      getChatFromServer();
    }
  }, [KBSelect]);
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
          <Header
            setting={setting}
            setSetting={setSetting}
            KBSelect={KBSelect}
            setKBSelect={setKBSelect}
            taskSelect={taskSelect}
            setTaskSelect={setTaskSelect}
          />
          <ChatPanel
            sendChat={sendChat}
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
            sendChat={sendChat}
            setSetting={setSetting}
            setting={setting}
            width={widthReport}
            taskSelect={taskSelect}
          />
        </div>
      </div>
    </Fragment>
  );
}
