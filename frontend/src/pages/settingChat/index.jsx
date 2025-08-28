import * as React from 'react';
import { Form, Row, Col, InputGroup, Dropdown, Card } from 'react-bootstrap';
import PageHeader from 'components/pageheader/pageheader';
import InputEL from 'components/input/Text';
import TextArea from 'components/input/WithLabel/TextArea';
import InputRange from 'components/input/Range';
import InputNumber from 'components/input/Number';
import { settingDefault } from 'pages/Chat/useSetting';
import ChatServices from 'services/chat';
import './styles.scss';

export default function SettingChat() {

  const [settings, setSettings] = settingDefault();
  const [isLoading, setIsLoading] = React.useState(false);
  const [projectTask, setProjectTask] = React.useState("");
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
  const handleChange = (value, key) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleClickCheck = (e, key) => {
    setSettings({ ...settings, [key]: e.target.checked });
  };

  const confirmAction = async () => {
    setIsLoading(true);
    try {
      const res = await ChatServices.saveSetting(settings);
      if (res.status === 200) {
        setSettings(res.data)
      }
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }

  };
  const action = [
    { text: 'Save', action: () => { confirmAction(); console.log(settings, 'settings') }, variant: 'primary' }
  ];
  React.useEffect(() => {
    const getSettings = async () => {
      setIsLoading(true);
      try {
        const res = await ChatServices.getSetting();
        setSettings(res.data);
        return res;
      } catch (err) {
        console.log(err);
      } finally {
        setIsLoading(false);
      }
    }
    getSettings();
  }, [])
  return (
    <React.Fragment>
      <PageHeader title='Settings' isAction={true} action={action} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body className={`custom-card__body ${isLoading ? 'disabled-content' : ''}`}>
              {isLoading && (
                <div className="loading-overlay">
                  <div className="loading-spinner"></div>
                </div>
              )}
              <InputEL
                widthLabel={158}
                maxLength={50000}
                value={settings.system_prompt}
                label={"Project Context"}
                change={(e) => handleChange(e.target.value, "system_prompt")}
              />
              <Row className="mb-3">
                <InputEL
                  widthLabel={158}
                  maxLength={500}
                  row={5}
                  value={settings.prompt}
                  label={"User Prompt template"}
                  change={(e) => handleChange(e.target.value, "prompt")}
                />
              </Row>
              <Row className="mb-3">
                <InputEL
                  widthLabel={158}
                  maxLength={50000}
                  value={settings.agent_context}
                  label={"Agent Context"}
                  change={(e) => handleChange(e.target.value, "agent_context")}
                />
              </Row>
              <Row className="mb-3">
                <InputEL
                  widthLabel={158}
                  maxLength={50000}
                  value={settings.citation_prompt}
                  label={"Citation Prompt"}
                  change={(e) => handleChange(e.target.value, "citation_prompt")}
                />
              </Row>
              <Row className="mb-3">
                <InputEL
                  widthLabel={158}
                  maxLength={50000}
                  value={settings.citation_refine_prompt}
                  label={"Citation Refine Prompt"}
                  change={(e) => handleChange(e.target.value, "citation_refine_prompt")}
                />
              </Row>
              <Row className="mb-3">
                <InputEL
                  widthLabel={158}
                  maxLength={50000}
                  value={settings.graph_mode_routing_system_prompt}
                  label={"Graph Mode Routing System Prompt"}
                  change={(e) => handleChange(e.target.value, "graph_mode_routing_system_prompt")}
                />
              </Row>
              <Row className="mb-3">
                <InputEL
                  widthLabel={158}
                  maxLength={50000}
                  value={settings.graph_mode_routing_user_prompt}
                  label={"Graph Mode Routing User Prompt"}
                  change={(e) => handleChange(e.target.value, "graph_mode_routing_user_prompt")}
                />
              </Row>

              <Row className="mb-3">
                <InputEL
                  widthLabel={158}
                  maxLength={50000}
                  value={settings.refine_prompt}
                  label={"Refine Prompt"}
                  change={(e) => handleChange(e.target.value, "refine_prompt")}
                />
              </Row>
              <Row className="mb-3" style={{ display: "flex", flexDirection: "row" }}>
                <InputRange
                  name="dense_weight"
                  widthLabel={200}
                  value={settings.dense_weight}
                  max={1}
                  label={"Dense Weight"}
                  onChange={(e) => handleChange(e, "dense_weight")}
                />

              </Row>
              <Row className="mb-3">
                <InputNumber
                  name="retriever_top_k_temp"
                  value={settings.retriever_top_k_temp}
                  widthLabel={200}
                  label={"Retriever top k temp"}
                  style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
                  onChange={(e) => handleChange(e, "retriever_top_k_temp")}
                />
              </Row>
              <Row className="mb-3">
                <InputNumber
                  widthLabel={200}
                  value={settings.retriever_top_k}
                  label={"Retriever top k"}
                  style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
                  onChange={(e) => handleChange(e, "retriever_top_k")}
                />
              </Row>
              <Row className="mb-3">
                <InputNumber
                  widthLabel={200}
                  value={settings.top_n}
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
                  value={settings.temperature}
                  label={"temperature"}
                  style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
                  onChange={(e) => handleChange(e, "temperature")}
                />
              </Row>
              <Row className="mb-3">
                <InputRange widthLabel={200} value={settings.top_p} max={1} label={"Top P"} onChange={(value) => handleChange(value, "top_p")} />
              </Row>
              <Row className="mb-3">
                <InputNumber
                  widthLabel={200}
                  value={settings.max_tokens}
                  label={"max tokens "}
                  style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
                  onChange={(e) => handleChange(e, "max_tokens")}
                />
              </Row>
              <Row className="mb-3">
                <InputNumber
                  widthLabel={200}
                  value={settings.top_k}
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
                  value={settings.frequency_penalty}
                  label={"frequency penalty"}
                  style={{ display: "flex", height: "36.9px", alignItems: "baseline" }}
                  onChange={(e) => handleChange(e, "frequency_penalty")}
                />
              </Row>
              <div className="gy-3">
                <div className="d-flex align-items-center">
                  <div>
                    <Form.Label style={{ width: "200px", textTransform: "capitalize", marginBottom: 0 }}>Is Agent Enabled</Form.Label>
                  </div>
                  <Form.Check
                    id="is_agent_enabled"
                    name="is_agent_enabled"
                    type="checkbox"
                    className="form-check-md d-flex align-items-center"
                    value={settings.is_agent_enabled}
                    onClick={(e) => handleClickCheck(e, 'is_agent_enabled')}
                  />
                </div>
              </div>
              <div className="gy-3 mt-3">
                <div className="d-flex align-items-center">
                  <div>
                    <Form.Label style={{ width: "200px", textTransform: "capitalize", marginBottom: 0 }}>Follow Questions</Form.Label>
                  </div>
                  <Form.Check
                    id="is_follow_questions"
                    name="is_follow_questions"
                    type="checkbox"
                    className="form-check-md d-flex align-items-center"
                    value={settings.is_follow_questions}
                    checked={settings.is_follow_questions}
                    onClick={(e) => handleClickCheck(e, 'is_follow_questions')}
                  />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>


    </React.Fragment>
  )
}