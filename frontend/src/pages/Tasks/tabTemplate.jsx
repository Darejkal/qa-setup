import * as React from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import QuillEditor from "pages/Chat/components/report/quillEditor";
import "react-quill/dist/quill.snow.css";
import * as cheerio from "cheerio";
import * as mammoth from "mammoth";

import { PATH_NAME } from 'configs';
import tasksServices from 'services/tasksServices';
import { Message } from 'components/Dialog/utils';
import { checkHasPermission, PERMISSIONS } from 'configs/userRole';

export default function TabTemplate({task, setTask}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [template, setTemplate] = React.useState("");

  if (!checkHasPermission(PERMISSIONS.READ_KB)) {
    navigate(PATH_NAME.ERROR_403);
  }

  React.useEffect(() => {
    if (task.id) {
      setTemplate(task.template)
    }
  }, [task]);

  const handleCancel = () => {
    setTemplate(task.template);
  }
  const handleSave = async () => {
    const newTask = { ...task, template: template };
    const res = await tasksServices.TASK.update(newTask);
    if (res.status === 200) {
      dispatch(Message.Success.Show("Updated success"));
      setTask(newTask);
    } else {
      dispatch(Message.Error.Create('Something went wrong'));
    }
  }

  const hiddenFileInput = React.useRef();
  const fileChange = async (event) => {
    const file = event.target.files[0];
    if (!file || !file.name.endsWith(".docx")) {
      window.alert("Please input docx file.");
      return;
    }
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      if (result.messages.length > 0) {
        console.warn("Conversion warnings:", result.messages);
      }
      setTemplate(result.value);
    } catch (err) {
      console.error("Error converting file: " + err.message);
    }
    event.target.value = "";
  };
  const importWordFile = () => {
    hiddenFileInput.current.click();
  };

  return (
    <div style={{ background: 'white', marginBottom: '8px' }}>
      <input type="file" onChange={fileChange} ref={hiddenFileInput} style={{ display: "none" }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px' }}>
        <div>
          <Button variant="primary" type="button" className="btn" style={{ marginRight: '8px' }} onClick={importWordFile}>
            Import file
          </Button>
        </div>
        <div>
          <Button variant="light" type="button" className="btn" style={{ marginRight: '8px' }} onClick={handleCancel}>
            Undo
          </Button>
          <Button variant="primary" type="button" className="btn" onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
      <QuillEditor
        str={template}
        setStr={(v, _dd, _e, instance) => {
          setTemplate(v);
        }}
      />
    </div>
  );
}
