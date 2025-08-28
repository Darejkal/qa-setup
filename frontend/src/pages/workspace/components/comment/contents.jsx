import * as React from 'react';
import { useDispatch } from "react-redux";
import { Col, Row, Card, Button, Badge } from 'react-bootstrap';
import { Message } from 'components/Dialog/utils';
import face1 from '../../../../assets/images/company-logos/11.png'
import { formatDate } from 'helpers/timeConvert';
import ConfirmDelete from 'components/Dialog/confirmDelete';
import Editor from 'components/quillEditor/quilleditor';
import CaseCommentsService from 'services/caseTypeServiceFolder/caseCommentsServices';

import './styles.scss'
import { getData } from 'helpers/responseServices';
import { getUser } from 'services/localStorage';

import CustomAvatar from './customAvatar';

const myAccount = JSON.parse(getUser());

export default function Contents({ content, onEdit, onDelete }) {
  const dispatch = useDispatch();
  const [commentLocal, setCommentLocal] = React.useState(content || {});
  const [isOpenDialog, setIsOpenDialog] = React.useState(false)
  const [isOpenEditor, setIsOpenEditor] = React.useState(false);
  const handleEdit = async (newContent) => {
    const dataLocal = {
      id: Number(commentLocal?.commentId),
      caseId: commentLocal?.caseId,
      commentText: newContent,
      modifiedby: myAccount?.id,
    }
    try {
      const res = await CaseCommentsService.update(dataLocal);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        onEdit();
      }
    } catch (error) {
      dispatch(Message.Error.Create(error.response.data.message));
    } finally {
      setIsOpenEditor(false);
    }
    console.log(dataLocal, 'data loca;');
  };
  const handleDelete = async () => {
    setIsOpenDialog(false);
    try {
      const res = await CaseCommentsService.deleteComment(commentLocal?.commentId);
      const { isSuccess } = getData(res);
      if (isSuccess) {
        onDelete();
        setIsOpenDialog(false);
      }
    } catch (error) {
      dispatch(Message.Error.Create(error?.response?.data?.message))
    } finally {

    }

  };
  React.useEffect(() => {
    setCommentLocal(content);
  }, [content]);

  return (
    <div className="timeline-body p-3 custom-comments">
      <div className="d-flex align-items-top timeline-main-content flex-wrap mt-0">
        {/* <div className="avatar avatar-md online me-3 avatar-rounded mt-sm-0 mt-4">
          <img alt="avatar" src={face1} />
        </div> */}
        <CustomAvatar fullName={commentLocal?.userCreated?.userName} id={commentLocal?.userCreated?.userId} />
        {isOpenEditor ? (
          <div className="flex-fill">
            <Editor
              placeholder={'Write something...'}
              onContentChange={handleEdit}
              onCancel={() => setIsOpenEditor(false)}
              initialValue={commentLocal?.commentText}
              comment={commentLocal?.commentText}
            />
          </div>
        ) : (
          <div className="flex-fill">
            <div className="d-flex align-items-center">
              <div className="mt-sm-0 mt-2">
                <p className="mb-0 fs-14 fw-semibold">{commentLocal?.userCreated?.userName}</p>
                <p className='custom-link' dangerouslySetInnerHTML={{ __html: commentLocal?.commentText }}></p>
                <div className="flex-fill">
                  <Badge
                    bg='success-transparent'
                    className="badge fw-semibold mx-1"
                    onClick={() => setIsOpenEditor(!isOpenEditor)}
                  >
                    Edit
                  </Badge>
                  <Badge
                    onClick={() => setIsOpenDialog(true)}
                    bg="danger-transparent"
                    className="badge fw-semibold mx-1"
                  >
                    Delete
                  </Badge>
                </div>
              </div>
              <div className="ms-auto">
                <span className="float-end badge bg-light text-muted timeline-badge">
                  {formatDate(commentLocal?.createdon, 'DD/MM/YYYY hh:mm')}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
      <ConfirmDelete
        open={isOpenDialog}
        title="Delete this comment?"
        text="Once you delete, it's gone for good."
        onConfirm={handleDelete}
        cancel={() => setIsOpenDialog(false)}
      />
    </div>
  )
}