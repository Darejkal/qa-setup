import InputEL from "components/input/Text";

import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Row, Col, InputGroup, Dropdown } from "react-bootstrap";
import InputNumber from "components/input/Number";
import InputRange from "components/input/Range";
import "../styles.scss";
import ChatServices from "services/chat";

export default function SettingModal({ isOpenModal, handleCancel, setting, setSetting }) {
  const [tmpSetting, setTmpSetting] = useState({});
  const handleChange = (value, text) => {
    setTmpSetting({ ...tmpSetting, [text]: value });
  };
  // const getProjectTaskFromLocalStorage = () => {
  //   const storedProjectTask = localStorage.getItem('projectTask');
  //   return storedProjectTask || setting.projectTask;
  // };
  const [projectTask, setProjectTask] = React.useState("");
  const handleCancelLocal = async () => {
    handleCancel();
    setTmpSetting(setting);
  };
  const confirmAction = async () => {
    handleCancel();
    // localStorage.setItem("projectTask", projectTask);
    const settingKey = {
      'projectTask': projectTask,
      'is_follow_questions': tmpSetting.is_follow_questions,
    }
    const settingKeyString = JSON.stringify(settingKey);
    localStorage.setItem("settingKey", settingKeyString);
    await setSetting({ ...tmpSetting, projectTask: projectTask });
    ChatServices.saveSetting(tmpSetting);
  };

  function handleClickCheck(e, checkboxName) {
    const isChecked = e.target.checked;
    if (checkboxName === 'is_agent_enabled') {
      setTmpSetting({ ...tmpSetting, is_agent_enabled: isChecked });
    } else if (checkboxName === 'is_follow_questions') {
      setTmpSetting({ ...tmpSetting, is_follow_questions: isChecked });
    }
  }
  const generatePrompt = (projectTask) => {
    switch (projectTask) {
      case "Legal Research":
        return "Trả lời câu hỏi một cách chính xác nhất dựa trên các văn bản liên quan được cung cấp.\n\nVăn bản liên quan:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n- Bằng chứng: Trình bày các bằng chứng, thông tin, hoặc dữ liệu cụ thể mà bạn có được.\n- Diễn giải: Giải thích ý nghĩa của bằng chứng, giải mã nó để làm rõ cách mà nó liên quan đến vấn đề đang thảo luận.\n- Kết luận: Tóm tắt kết luận rút ra từ các bằng chứng và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n\nCâu trả lời dưới dạng markdown:\n";
      case "Contract Review":
        return " Trả lời câu hỏi một cách chính xác nhất dựa trên các điều khoản trong hợp đồng được cung cấp.\n\nHợp đồng liên quan:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trảlời dưới dạng markdown theo mẫu:\n\n  **Điều khoản chính**: Liệt kê và trình bày các điều khoản chính liên quan đến câu hỏi.\n  **Diễn giải**: Giải thích ý nghĩa của các điều khoản này và cách chúng áp dụng vào câu hỏi.\n  **Kết luận**: Tóm tắt kết luận rút ra từ các điều khoản và diễn giải, đưa ra một ý kiến hoặc nhận định cuối cùng.\n\nCâu trả lời dưới dạng markdown:\n";
      case "Case Analysis":
        return "Phân tích chi tiết vụ việc được cung cấp và trả lời câu hỏi dựa trên các sự kiện và nguyên tắc pháp lý liên quan.\n\nChi tiết vụ việc:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n  **Sự kiện**: Tóm tắt các sự kiện chính của vụ việc.\n  **Nguyên tắc pháp lý**: Xác định và giải thích các nguyên tắc pháp lý hoặc tiền lệ liên quan.\n  **Phân tích**: Áp dụng các nguyên tắc pháp lý vào các sự kiện của vụ việc.\n  **Kết luận**: Đưa ra ý kiến hoặc phán quyết cuối cùng dựa trên phân tích.\n\nCâu trả lời dưới dạng markdown:/n";
      case "General Legal Guidance":
        return "Cung cấp hướng dẫn pháp lý chung dựa trên ngữ cảnh và câu hỏi được cung cấp.\n\nNgữ cảnh:\n\n{context_str}\n\nCâu hỏi: {query_str}\n\nCâu trả lời dưới dạng markdown theo mẫu:\n\n  **Khung pháp lý**: Tóm tắt khung pháp lý hoặc quy định liên quan.\n  **Lời khuyên**: Đưa ra lời khuyên thực tế hoặc các bước cần thực hiện để giải quyết vấn đề.\n  **Rủi ro và cân nhắc**: Nêu rõ các rủi ro tiềm ẩn hoặc các yếu tố quan trọng cần cân nhắc.\n  **Kết luận**: Tóm tắt hướng dẫn và đưa ra khuyến nghị cuối cùng.\n\nCâu trả lời dưới dạng markdown:/n";
      default:
        return "Please provide a valid project task to generate a prompt.";
    }
  };
  useEffect(() => {
    setTmpSetting({ ...tmpSetting, prompt: generatePrompt(projectTask) });
  }, [projectTask]);
  useEffect(() => {
    setTmpSetting(setting);
    // const storedProjectTask = localStorage.getItem("projectTask");
    const storedSettingKey = localStorage.getItem("settingKey")
    if (storedSettingKey) {
      setProjectTask(JSON.parse(storedSettingKey).projectTask);
    }else {
      setProjectTask(setting.projectTask);
    }
  }, [setting]);
  return (
    <Modal size={"lg"} show={isOpenModal} onHide={handleCancelLocal} backdrop="static">
      <Modal.Header className="d-flex justify-content-center flex-column">
        <Modal.Title as="h6">Settings</Modal.Title>
      </Modal.Header>

      <Modal.Body className="custom-scroll-modal">
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.system_prompt}
          label={"Project Context"}
          change={(e) => handleChange(e.target.value, "system_prompt")}
        />
        <div style={{ display: "flex", paddingBottom: "8px" }}>
          <Form.Label style={{ width: "156px", textTransform: "capitalize" }}>Task</Form.Label>
          <Col style={{ flex: 1, zIndex: 2 }}>
            <InputGroup className="has-validation" style={{ zIndex: 0 }}>
              <Dropdown className="dropdown">
                <Dropdown.Toggle variant="secondary-light" className="btn-wave waves-light no-caret" type="button">
                  {projectTask}
                </Dropdown.Toggle>
                <Dropdown.Menu onClick={(e) => setProjectTask(e.target.innerText)}>
                  <Dropdown.Item>Legal Research</Dropdown.Item>
                  <Dropdown.Item>Contract Review</Dropdown.Item>
                  <Dropdown.Item>Case Analysis</Dropdown.Item>
                  <Dropdown.Item>General Legal Guidance</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </InputGroup>
          </Col>
        </div>
        <Row className="mb-3">
          {/* <InputEL widthLabel={158} maxLength={50000} value={tmpPrompt} label={"Prompt"} change={(e) => setTmpPrompt(e)} /> */}
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.prompt}
            label={"User Prompt template"}
            change={(e) => handleChange(e.target.value, "prompt")}
          />
        </Row>
        <Row className="mb-3">
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.agent_context}
            label={"Agent Context"}
            change={(e) => handleChange(e.target.value, "agent_context")}
          />
        </Row>
        <Row className="mb-3">
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.citation_prompt}
            label={"Citation Prompt"}
            change={(e) => handleChange(e.target.value, "citation_prompt")}
          />
        </Row>
        <Row className="mb-3">
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.citation_refine_prompt}
            label={"Citation Refine Prompt"}
            change={(e) => handleChange(e.target.value, "citation_refine_prompt")}
          />
        </Row>
        <Row className="mb-3">
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.graph_mode_routing_system_prompt}
            label={"Graph Mode Routing System Prompt"}
            change={(e) => handleChange(e.target.value, "graph_mode_routing_system_prompt")}
          />
        </Row>
        <Row className="mb-3">
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.graph_mode_routing_user_prompt}
            label={"Graph Mode Routing User Prompt"}
            change={(e) => handleChange(e.target.value, "graph_mode_routing_user_prompt")}
          />
        </Row>

        <Row className="mb-3">
          <InputEL
            widthLabel={158}
            maxLength={50000}
            value={tmpSetting.refine_prompt}
            label={"Refine Prompt"}
            change={(e) => handleChange(e.target.value, "refine_prompt")}
          />
        </Row>
        <Row className="mb-3" style={{ display: "flex", flexDirection: "row" }}>
          <InputRange
            name="dense_weight"
            widthLabel={200}
            value={tmpSetting.dense_weight}
            max={1}
            label={"Dense Weight"}
            onChange={(e) => handleChange(e, "dense_weight")}
          />
        </Row>
        <Row className="mb-3">
          <InputNumber
            name="retriever_top_k_temp"
            value={tmpSetting.retriever_top_k_temp}
            widthLabel={200}
            label={"Retriever top k temp"}
            style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
            onChange={(e) => handleChange(e, "retriever_top_k_temp")}
          />
        </Row>
        <Row className="mb-3">
          <InputNumber
            widthLabel={200}
            value={tmpSetting.retriever_top_k}
            label={"Retriever top k"}
            style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
            onChange={(e) => handleChange(e, "retriever_top_k")}
          />
        </Row>
        <Row className="mb-3">
          <InputNumber
            widthLabel={200}
            value={tmpSetting.top_n}
            label={"Top N"}
            style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
            onChange={(e) => handleChange(e, "top_n")}
          />
        </Row>
        <Row className="mb-3">
          <InputNumber
            widthLabel={200}
            isFloat={true}
            stepFloat={0.1}
            value={tmpSetting.temperature}
            label={"temperature"}
            style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
            onChange={(e) => handleChange(e, "temperature")}
          />
        </Row>
        <Row className="mb-3">
          <InputRange widthLabel={200} value={tmpSetting.top_p} max={1} label={"Top P"} onChange={(value) => handleChange(value, "top_p")} />
        </Row>
        <Row className="mb-3">
          <InputNumber
            widthLabel={200}
            value={tmpSetting.max_tokens}
            label={"max tokens "}
            style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
            onChange={(e) => handleChange(e, "max_tokens")}
          />
        </Row>
        <Row className="mb-3">
          <InputNumber
            widthLabel={200}
            value={tmpSetting.top_k}
            label={"top k "}
            style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
            onChange={(e) => handleChange(e, "top_k")}
          />
        </Row>
        <Row className="mb-3">
          <InputNumber
            widthLabel={200}
            stepFloat={0.1}
            isFloat={true}
            value={tmpSetting.frequency_penalty}
            label={"frequency penalty"}
            style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
            onChange={(e) => handleChange(e, "frequency_penalty")}
          />
        </Row>
        <div className="gy-3">
          <div className="d-flex align-items-center">
            <div>
              <Form.Label style={{ width: "156px", textTransform: "capitalize", marginBottom: 0 }}>Is Agent Enabled</Form.Label>
            </div>
            <Form.Check
              id="is_agent_enabled"
              name="is_agent_enabled"
              type="checkbox"
              className="form-check-md d-flex align-items-center"
              value={tmpSetting.is_agent_enabled}
              onClick={(e) => handleClickCheck(e, 'is_agent_enabled')}
            />
          </div>
        </div>
        <div className="gy-3 mt-3">
          <div className="d-flex align-items-center">
            <div>
              <Form.Label style={{ width: "156px", textTransform: "capitalize", marginBottom: 0 }}>Follow Questions</Form.Label>
            </div>
            <Form.Check
              id="is_follow_questions"
              name="is_follow_questions"
              type="checkbox"
              className="form-check-md d-flex align-items-center"
              value={tmpSetting.is_follow_questions}
              checked={tmpSetting.is_follow_questions}
              onClick={(e) => handleClickCheck(e, 'is_follow_questions')}
            />
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleCancelLocal} className="rounded-pill">
          Cancel
        </Button>
        <Button className="rounded-pill" variant="primary" onClick={confirmAction}>
          Confirm
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
