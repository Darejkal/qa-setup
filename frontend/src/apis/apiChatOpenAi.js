import axios from "axios";
import { getUser } from "services/localStorage";

const myAccount = JSON.parse(getUser());

const OPENAI_API_URL = import.meta.env.REACT_APP_OPENAI_API_URL || "https://api.openai.com/v1/chat/completions";
const OPENAI_API_KEY = import.meta.env.REACT_APP_OPEN_AI_KEY; 

export const apiOpenAI = axios.create({
  baseURL: OPENAI_API_URL,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${OPENAI_API_KEY}`,
  },
});

export const fetchOpenAIData = async (userMessage, stream = false) => {
  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [{ role: "user", content: userMessage }],
      stream: stream,
    }),
  });

  if (!response.body) throw new Error("No response body");

  if (stream) {
    return response.body.getReader();
  } else {
    const data = await response.json();
    return data;
  }
};

// export const fetchOpenAIData = async (userMessage, stream = false) => {
//   const response = await fetch(OPENAI_API_URL, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${OPENAI_API_KEY}`,
//     },
//     body: JSON.stringify({
//       model: "gpt-4-turbo",
//       messages: [
//         { role: "user", content: userMessage }
//       ],
//       functions: [
//         {
//           name: "get_response_and_related_questions",
//           description: "Get AI response along with related questions.",
//           parameters: {
//             type: "object",
//             properties: {
//               answer: { type: "string" },
//               relatedQuestions: {
//                 type: "array",
//                 items: { type: "string" }
//               }
//             }
//           }
//         }
//       ],
//       function_call: "auto",
//       stream: stream,
//     }),
//   });

//   if (!response.body) throw new Error("No response body");

//   if (stream) {
//     return response.body.getReader();
//   } else {
//     const data = await response.json();
//     return data.choices?.[0]?.message?.function_call?.arguments
//       ? JSON.parse(data.choices[0].message.function_call.arguments)
//       : { answer: "No response", relatedQuestions: [] };
//   }
// };
