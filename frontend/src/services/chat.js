import { apiChat, apiText2SQL, apiStreamChat, ENDPOINTS } from "apis/apiChat";
import { apiGenerateQuestion } from "apis/apiFile";
import { apiRequest } from "apis/apiUser";
import { generateChatRequest } from "pages/Chat/function.jsx";
import { getUser } from "services/localStorage";
import { getTaskValue } from "pages/Chat/function.jsx";


const getSetting = () => {
  return apiChat.get("settings");
};
const saveSetting = (setting) => {
  return apiChat.patch("settings", setting);
};

const postChat = (query, setting, chatData = [], kb = {}) => {
  const chatParams = generateChatRequest(query, setting, kb);
  if (getTaskValue(kb.task)==="SQL") {
    chatParams.chat_history = getChatHistory4DA(chatData);
    // return apiText2SQL.post("v1/text2sql/stream/chat", chatParams, {
    //   responseType: "stream",
    //   adapter: "fetch",
    // });
    return apiStreamChat.post("v1/text2sql/stream/chat", chatParams, {
      responseType: "stream",
      adapter: "fetch",
    });
  }
  if (getTaskValue(kb.task)==="DBT") {
    chatParams.chat_history = getChatHistory4DA(chatData);
    return apiStreamChat.post("v1/text2sql/stream/chatdbt", chatParams, {
      responseType: "stream",
      adapter: "fetch",
    });
  }
  // return apiText2SQL.post("v1/stream/chat", chatParams, {
  //   responseType: "stream",
  //   adapter: "fetch",
  // });
  
  return apiStreamChat.post("v1/text2sql/stream/chatda", chatParams, {
    responseType: "stream",
    adapter: "fetch",
  });
};
const generateSQL = (setting, chatData = [], kb = {}) => {
  const chatParams = generateChatRequest("Generate sql", setting, kb);
  chatParams.chat_history = getChatHistory4DA(chatData);
  chatParams.is_generate_sql = true;
  // return apiText2SQL.post("v1/text2sql/chat", chatParams);
  return apiStreamChat.post("v1/text2sql/chat", chatParams);
};
const getChatHistory4DA = (chatData) => {
  if (chatData.length === 0) {
    return [];
  }
  let history = [];
  chatData.forEach((item, index) => {
    if (!item.query) {
      return;
    }
    if (index + 1 >= chatData.length) {
      return;
    }
    const res = chatData[index + 1];
    if (!res.response) {
      history.push([item.query[0], ""]);
      return;
    }
    history.push([item.query[0], res.response]);
  });
  return history.slice(-5);
};

const getFollowQuestions = (chatData) => {
  const questions = chatData.filter((item) => item.query);
  const listQuestion = questions.map((item) => item.query[0]);
  const body = {
    model: "gpt-4o-mini",
    question_history: listQuestion,
    question_count: 3,
  };
  return apiGenerateQuestion.post("/v1/question_generator", body);
};
const saveChat = (chatData, kb) => {
  const key = "KB_" + kb.id;
  const savedUser = getUser();
  const parseUser = JSON.parse(savedUser);
  const body = {
    userId: parseUser.id,
    message: chatData,
    timestamp: new Date().toISOString(),
    key: key,
  };
  return apiRequest.post("/api/user-chat-history", body);
};
const saveChat2 = (chatData,) => {
  const key = "KB_JhNFNnQTGepnU7B8vNRKw";
  const savedUser = getUser();
  const parseUser = JSON.parse(savedUser);
  const body = {
    userId: parseUser.id,
    message: chatData,
    timestamp: new Date().toISOString(),
    key: key,
  };
  return apiRequest.post("/api/user-chat-history", body);
};
const getListChat = (kb, page = 1) => {
  const key = "KB_" + kb.id;
  const savedUser = getUser();
  const parseUser = JSON.parse(savedUser);
  const url = `/api/user-chat-history/search?start=${page}&size=50&userId=${parseUser.id}&key=${key}`;
  // const url = `/ping`;
  return apiRequest.get(url);
};
const getListChat2 = (page = 1) => {
  const key = "KB_JhNFNnQTGepnU7B8vNRKw";
  const savedUser = getUser();
  const parseUser = JSON.parse(savedUser);
  const url = `/api/user-chat-history/search?start=${page}&size=50&userId=${parseUser.id}&key=${key}`;
  // const url = `/ping`;
  return apiRequest.get(url);
};

const ChatServices = {
  getSetting,
  postChat,
  generateSQL,
  getFollowQuestions,
  saveSetting,
  saveChat,
  getListChat,
  getListChat2,
  saveChat2,
};

export default ChatServices;
