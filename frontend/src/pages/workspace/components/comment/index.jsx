import React, {
  useEffect,
  useState,
} from "react";
import { useDispatch } from "react-redux";
import { Col,  Row, Card } from 'react-bootstrap';
import { Message } from "components/Dialog/utils";
import Editor from "components/quillEditor/quilleditor";
import Textarea from "components/input/Textarea";
import { getUser } from "services/localStorage";
import CaseCommentsService from "services/caseTypeServiceFolder/caseCommentsServices";
import Contents from "./contents";
import { getData } from "helpers/responseServices";

const myAccount = JSON.parse(getUser());

const Comment = ({ caseObject, setUpdated }) => {
  const dispatch = useDispatch();
  
  const [listContent, setListContent] = useState([]);
  const [isShowEditor, setIsShowEditor] = useState(false);
  const handleContentChange = async (newContent) => {
    const dataComment = {
      caseId: caseObject?.caseId,
      commentText: newContent,
      createdby: myAccount?.id
    };
    try {
      const res = await CaseCommentsService.create(dataComment);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        fetAllContent();
        setIsShowEditor(false);
        setUpdated(Date.now());
      }
    } catch (error) {
      dispatch(Message.Error.Create(error.response.data.message));
    }
  };
  const fetAllContent = async () => {
    const caseId = caseObject?.caseId;
    try {
      const res = await CaseCommentsService.fetchAll(caseId);
      
      if (res?.status === 200) {
        setListContent(res?.data?.data || []);
      }
    } catch (error) {
      dispatch(Message.Error.Create(error.response.data.message))
    }
  }
  useEffect(() => {
    caseObject?.caseId && fetAllContent();
    return () => { 
      // No cleanup needed in this case 
    };
  }, [caseObject])
  return (
    <div className="widget-item">
      <div className="widget-item_header">
        <h6 className="m-0 text-white">Comments {listContent?.length > 0 ? `[${listContent?.length}]` : ''}</h6>
      </div>
      <div
        className="pt-1 custom-scrollbar-css"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "auto",
        }}
      >
        <Row>
          <Col xl={12}>
            <Card className="card custom-card">
              <Card.Body>
                {isShowEditor ? (
                  <Editor
                    placeholder={'Write something...'}
                    onContentChange={handleContentChange}
                    onCancel={() => setIsShowEditor(false)}
                    initialValue={'Add a comments...'}
                  />
                ) : (
                  <Textarea
                    onClick={() => setIsShowEditor(true)}
                    placeholder={'Add a comments...'}
                  />
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col xl={12}>
            {listContent?.length > 0 && (
              <ul style={{listStyleType: 'none'}}>
                {listContent.map((item) => (
                  <li key={item.id}>
                    <Contents
                      content={item}
                      onDelete={() => {
                        fetAllContent();
                        setUpdated(Date.now());
                      }}
                      onEdit={fetAllContent}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default Comment;
