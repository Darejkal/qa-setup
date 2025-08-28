import { TASH_LIST } from "pages/Chat/constant";

const generateRefinePrompt = (chatStr, setting) => {
  // const lastAnswer = chatData.filter((item) => item.response);
  // let lastAnswerStr = "";
  // if (lastAnswer.length > 0) {
  //   lastAnswerStr = lastAnswer[lastAnswer.length - 1].response;
  // }
  return `**Truy vấn ban đầu:** {query_str}  \n**Câu trả lời hiện tại:** {existing_answer}\n\n**Ngữ cảnh bổ sung:**  \n------------  \n{context_msg}  \n------------\n\n**Hướng dẫn:**  \nSử dụng ngữ cảnh được cung cấp để cải thiện câu trả lời hiện tại nếu nó giúp cải thiện phản hồi. Nếu ngữ cảnh không hữu ích, chỉ cần trả lại câu trả lời ban đầu.\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n- Bằng chứng: Trình bày các bằng chứng, thông tin, hoặc dữ liệu cụ thể mà bạn có được.\n- Diễn giải: Giải thích ý nghĩa của bằng chứng, giải mã nó để làm rõ cách mà nó liên quan đến vấn đề đang thảo luận.\n- Kết luận: Tóm tắt kết luận rút ra từ các bằng chứng và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n\n**Câu trả lời được tinh chỉnh dưới dạng markdown:**\n`;
};
export const generatePrompt = (chatStr, setting) => {
  if (setting.projectTask === "Legal Research") {
    return "Trả lời câu hỏi một cách chính xác nhất dựa trên các văn bản liên quan được cung cấp.\n\nVăn bản liên quan:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n- Bằng chứng: Trình bày các bằng chứng, thông tin, hoặc dữ liệu cụ thể mà bạn có được.\n- Diễn giải: Giải thích ý nghĩa của bằng chứng, giải mã nó để làm rõ cách mà nó liên quan đến vấn đề đang thảo luận.\n- Kết luận: Tóm tắt kết luận rút ra từ các bằng chứng và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n\nCâu trả lời dưới dạng markdown:\n";
  }

  if (setting.projectTask === "Contract Review") {
    return "Trả lời câu hỏi một cách chính xác nhất dựa trên các điều khoản trong hợp đồng được cung cấp.\n\nHợp đồng liên quan:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trảlời dưới dạng markdown theo mẫu:\n\n  **Điều khoản chính**: Liệt kê và trình bày các điều khoản chính liên quan đến câu hỏi.\n  **Diễn giải**: Giải thích ý nghĩa của các điều khoản này và cách chúng áp dụng vào câu hỏi.\n  **Kết luận**: Tóm tắt kết luận rút ra từ các điều khoản và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n\nCâu trả lời dưới dạng markdown:\n";
  }

  if (setting.projectTask === "Case Analysis") {
    return "Phân tích chi tiết vụ việc được cung cấp và trả lời câu hỏi dựa trên các sự kiện và nguyên tắc pháp lý liên quan.\n\nChi tiết vụ việc:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n  **Sự kiện**: Tóm tắt các sự kiện chính của vụ việc.\n  **Nguyên tắc pháp lý**: Xác định và giải thích các nguyên tắc pháp lý hoặc tiền lệ liên quan.\n  **Phân tích**: Áp dụng các nguyên tắc pháp lý vào các sự kiện của vụ việc.\n  **Kết luận**: Đưa ra ý kiến hoặc phán quyết cuối cùng dựa trên phân tích.\n\nCâu trả lời dưới dạng markdown:/n";
  }

  if (setting.projectTask === "General Legal Guidance") {
    return "Cung cấp hướng dẫn pháp lý chung dựa trên ngữ cảnh và câu hỏi được cung cấp.\n\nNgữ cảnh:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n  **Khung pháp lý**: Tóm tắt khung pháp lý hoặc quy định liên quan.\n  **Lời khuyên**: Đưa ra lời khuyên thực tế hoặc các bước cần thực hiện để giải quyết vấn đề.\n  **Rủi ro và cân nhắc**: Nêu rõ các rủi ro tiềm ẩn hoặc các yếu tố quan trọng cần cân nhắc.\n  **Kết luận**: Tóm tắt hướng dẫn và đưa ra khuyến nghị cuối cùng.\n\nCâu trả lời dưới dạng markdown:/n";
  }

  return "";
};

function generateSystemPrompt(chatStr, setting) {
  if (setting.projectContext !== "") {
    return setting.projectContext;
  }
  return;
}

export const generateChatRequest = (chatStr, setting, kb) => {
  const request = {
    is_online_search_enabled: setting.is_online_search_enabled ? true : false,
    // is_graphrag_enabled: true,
    // // graph_mode: setting.deepDive ? "local" : "global",
    // graph_mode: setting.graph_mode,
    query: chatStr,
    space_id: "KB_" + kb.id,
    // is_citation: setting.is_citation,
    // refine_prompt: generateRefinePrompt(chatStr, setting),
    // prompt: setting.prompt,
    // system_prompt: setting.projectContext,

    // dense_weight: setting.dense_weight,
    // retriever_top_k_temp: setting.retriever_top_k_temp,
    // retriever_top_k: setting.retriever_top_k,
    // top_n: setting.top_n,
    // temperature: setting.temperature,
    // top_p: setting.top_p,
    // max_tokens: setting.max_tokens,
    // top_k: setting.top_k,
    // is_agent_enabled: setting.is_agent_enabled,
    // frequency_penalty: setting.frequency_penalty,

    // prefix_index: setting.prefix_index,
    more_context: setting.more_context,
    // new key
    // citation_refine_prompt: setting.citation_refine_prompt,
    // citation_prompt: setting.citation_prompt,
    // agent_context: setting.agent_context,
    // graph_mode_routing_system_prompt: setting.graph_mode_routing_system_prompt,
    // graph_mode_routing_user_prompt: setting.graph_mode_routing_user_prompt,
  };
  return request;
};

export const linkRenderer = (props) => {
  return (
    <a href={props.href} target="_blank" rel="noreferrer">
      {props.children}
    </a>
  );
};

export const getTaskValue = (task) => {
  if (!task || !task.id || !task.action) {
    return "Normal";
  }

  const action = JSON.parse(task.action);
  if (action ) {
    if(action.includes("GEN_SQL")){
      return "SQL";
    } else if(action.includes("GEN_DBT")) {
      return "DBT"
    }
  }
  
  return "Normal";
}


// Helper để loại bỏ tag HTML
export function stripHtmlTags(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
}
