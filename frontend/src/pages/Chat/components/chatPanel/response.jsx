import React, { useEffect, useState } from "react";
import { Col } from "react-bootstrap";
import Markdown from "./markdown";
import SourcesComponent from "./sourceAndRelate";
import FollowQuestion from "./followQuestion";
import GenerateSQL from "./generateSQL";
import ListStageDialog from "./stagesDialog";

export default function Response({ data, setting, setSetting, sendChat, citation, index, taskSelect, stageContent }) {
  const [cl, setCl] = React.useState("markdown_" + parseInt(Math.random() * 100000).toString());
  const [totalTask, setTotalTask] = useState(2);
  const [openTask, setOpenTask] = useState(false);
  const [stages, setStages] = useState([]);
  const handleOpenListTask = () => {
    setOpenTask(!openTask);
    setStages(stageContent);
  }
  return (
    <li className="chat-item-start" style={{width: '100%' }}>
      <div className="chat-list-inner " style={{ maxWidth: '90%', width: '100%' }}>
        <div className="ms-3" style={{width: '100%' }}>
          {citation && citation.length > 0 && (
            <Col xl={12}>
              <SourcesComponent sources={citation} data={data} />
            </Col>
          )}
          <div className="main-chat-msg">
            <div style={{ background: '#fff', width: '100%', display: 'flex', justifyContent: 'space-between' }}>
              <p className="fs-15 d-flex align-items-center text-muted" style={{ marginLeft: 10, marginBottom: 0 }}>
                <i className="ri-question-answer-line" style={{ fontSize: 18, marginRight: 10 }}></i>
                <strong>Answer - {data.time} </strong>
              </p>
              {data?.stages && data?.stages.length > 0 && (
                <p className="fs-15 d-flex align-items-center text-muted" onClick={handleOpenListTask} style={{ marginLeft: 10, marginBottom: 0, cursor: 'pointer' }}>
                  <strong>{data?.stages?.length} stages </strong>
                  <i className='bx bx-chevrons-up' style={{ fontSize: 18, marginRight: 10 }}></i>
                </p>
              )}

            </div>
            <p className="mb-0" style={{ position: "relative" }}>
              {citation && <Markdown markdownStr={data.response} citation={citation} cl={cl} data={data} />}
            </p>
            <div className="vstack mt-2 gap-2 w-100 p-0 m-0 bg-transparent">
              {/* {data.can_generate_sql && (
                  <GenerateSQL data={data} onClick={() => sendChat({ ...data, is_generate_sql: true })} />
                )
              } */}
              {data.follow_questions && (
                <p className="fs-15 d-flex align-items-center text-muted" style={{ marginLeft: 10, marginBottom: 0 }}>
                  <i className="ri-question-line" style={{ fontSize: 18, marginRight: 10 }}></i>
                  <strong>Follow up questions</strong>
                </p>
              )}
              {data.follow_questions &&
                data.follow_questions.map((value, index) => (
                  <FollowQuestion key={`follow_${Math.random() * 1000}_${index}`} question={value} onClick={() => sendChat(value)} />
                )
                )}
            </div>
          </div>
        </div>
        <ListStageDialog
          isOpen={openTask}
          stages={data?.stages}
          onClose={() => setOpenTask(false)}
        />
      </div>
    </li>
  );
}
