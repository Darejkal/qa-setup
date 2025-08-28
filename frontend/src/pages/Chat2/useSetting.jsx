import * as React from "react";

export const settingDefault = () => {
  const storedSetting = localStorage.getItem("settingKey");
  const onlineSearch = localStorage.getItem("is_online_search_enabled");
  // const storeReport = localStorage.getItem("reportStr");
  const initialSetting = {
    isOpenRightPanel: true,
    isOpenLeftPanel: false,
    projectTask: storedSetting ? JSON.parse(storedSetting).projectTask : "Social Insurance & Labor Acts",
    system_prompt:
      "Công ty Ebara cần tư vấn pháp lý liên quan đến việc thay đổi cấu trúc thu nhập người lao động. Công ty Ebara quan tâm đến:\n\nCác phương án dự kiến xảy ra sau khi ABC thay đổi cấu trúc thu nhập áp dụng đối với người lao động tại Công ty\n\nTrình tự, thủ tục và các bước thực hiện theo các phương án dự kiến xảy ra sau khi ABC thay đổi cấu trúc thu nhập áp dụng đối với\n\nngười lao động tại Công ty\n\nCác biểu mẫu thực hiện các phương án dự kiến xảy ra sau khi Ebara thay đổi cấu trúc\n\nthu nhập áp dụng đối với người lao động tại Công ty\n\nTrình tự báo cáo và biểu mẫu báo cáo tình hình lao động của ABC nộp tại Sở lao động thương binh xã hội của tỉnh theo quy định tại  Nghị định 145/2020/NĐ-CP",
    graph_mode: "local",
    // overview: false,
    // deepDive: true,
    is_citation: true,
    internet: false,
    is_online_search_enabled: onlineSearch ? true : false,
    // reportStr: storeReport
    //   ? storeReport
    //   : '<h2><strong>1. Về vấn đề xây dựng thang bảng lương, định mức lao động và tăng giảm lương</strong></h2><p class="ql-indent-1">1.1. Về tiền lương</p><p class="ql-indent-1">1.2. Về xây dựng thang bảng lương</p><h2><strong>2. Về thỏa thuận giảm lương người lao động</strong></h2><p class="ql-indent-1">2.1. Căn cứ thời gian thực hiện thỏa thuận</p><p class="ql-indent-1">2.2. Các bước thực hiện</p><h2><strong>3. Về điều chuyển vị trí công việc</strong></h2><p class="ql-indent-1">3.1. Các trường hợp được điều chuyển lao động</p><p class="ql-indent-1">3.2. Thời hạn điều chuyển lao động</p><p class="ql-indent-1">3.3. Tiền lương của lao động khi điều chuyển</p><p class="ql-indent-1">3.4. Thông báo khi điều chuyển lao động</p><p class="ql-indent-1">3.5. Các bước điều chuyển</p><h2><strong>4. Về chấm dứt Hợp đồng lao động</strong></h2><p class="ql-indent-1">4.1 Căn cứ chấm dứt hợp đồng lao động</p><p class="ql-indent-1">4.2. Trợ cấp mất việc làm cho Người lao động do thay đổi cơ cấu tổ chức, tổ chức lại lao động</p><p class="ql-indent-1">4.3. Cách tính trợ cấp mất việc làm</p><p class="ql-indent-1">4.4. Trách nhiệm thông báo</p><p class="ql-indent-1">4.5.1 Các bước thực hiện khi chấm dứt hợp đồng với người lao động</p><p class="ql-indent-1">4.5.2. Quy trình thực hiện</p><h2><strong>5. Báo cáo biến động nhân sự</strong></h2><p class="ql-indent-1">5.1. Phạt vi phạm liên quan đến báo cáo lao động</p><p class="ql-indent-1">5.2. Cách thức nộp báo cáo biến động nhân sự</p>',
    reportStr: '',
    quill_delta: "",
    dense_weight: 0.9,
    retriever_top_k_temp: 50,
    retriever_top_k: 50,
    top_n: 3,
    temperature: 0.9,
    top_p: 0.9,
    max_tokens: 4096,
    top_k: 30,
    is_agent_enabled: false,
    frequency_penalty: 1.1,
    prompt: "",
    more_context: [],
    prefix_index: 0,
    citation_refine_prompt: "",
    citation_prompt: "",
    refine_prompt: "",
    agent_context: "",
    graph_mode_routing_system_prompt: "",
    graph_mode_routing_user_prompt: "",
    is_follow_questions: storedSetting ? JSON.parse(storedSetting).is_follow_questions : true,
  };
  const [setting, setSetting] = React.useState(initialSetting);
  return [setting, setSetting];
};

const convertMarkdownTableToHtml = (markdownTable) => {
    const rows = markdownTable
      .trim()
      .split("\n")
      .filter((row) => row.trim() !== "");

    if (rows.length < 2) return "";

    let htmlTable = "<table>\n";
    const headers = rows[0]
      .split("|")
      .map((cell) => cell.trim())
      .filter((cell) => cell);

    htmlTable += "  <thead>\n    <tr>\n";
    headers.forEach((header) => {
      htmlTable += `      <th>${header}</th>\n`;
    });
    htmlTable += "    </tr>\n  </thead>\n";

    htmlTable += "  <tbody>\n";
    for (let i = 2; i < rows.length; i++) {
      const cells = rows[i]
        .split("|")
        .map((cell) => cell.trim())
        .filter((cell) => cell);

      htmlTable += "    <tr>\n";
      cells.forEach((cell) => {
        htmlTable += `      <td>${cell}</td>\n`;
      });
      htmlTable += "    </tr>\n";
    }
    htmlTable += "  </tbody>\n</table>\n";

    return htmlTable;
  };

export const convertTextWithMarkdownTables = (text) => {
  const tableRegex = /\|[^\n]*\|[\n][\s]*(\|[-|\s]*\|[\n])?[\s]*(\|[^\n]*\|[\n]?)*/g;

  const results = text?.replace(tableRegex, convertMarkdownTableToHtml);
  return results;
}

export const getTag4Upload = (listKB) => {
  return listKB.map((item) => item.id);
}

export const getKey = (settings) => {
  return settings.projectTask;
  // return listKB.map((item) => item.id);
}
