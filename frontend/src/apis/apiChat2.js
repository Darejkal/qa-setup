import axios from "axios";
import { getUser } from "services/localStorage";
const myAccount = JSON.parse(getUser());
const SONAR_API_URL = import.meta.env.REACT_APP_SONAR_API_URL || "https://api.perplexity.ai/chat/completions";
const SONAR_API_KEY = import.meta.env.REACT_APP_SONAR_API_KEY;
const SONAR_SPACE_ID = import.meta.env.REACT_APP_SONAR_SPACE_ID;

export const apiSonar = axios.create({
  baseURL: SONAR_API_URL,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${SONAR_API_KEY}`,
  },
});
export const fetchSonarData = async (userMessage, stream) => {
  const response = await fetch(SONAR_API_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${SONAR_API_KEY}`,
    },
    body: JSON.stringify({
      model: "sonar-pro",
      messages: [{ role: "user", content: userMessage }],
      // return_related_questions: true,
      stream: stream,
    }),
  });

  if (!response.body) throw new Error("No response body");
  if (stream) {
    if (response.body && "getReader" in response.body) {
      return response.body.getReader(); 
    } else {
      return await response.json();
    }
  } else {
    const data = await response.json(); 
    return data;
  }
 
};

