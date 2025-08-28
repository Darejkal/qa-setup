import * as React from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import TextArea from "components/input/Textarea";
import { PATH_NAME } from 'configs';
import tasksServices from 'services/tasksServices';
import { Message } from 'components/Dialog/utils';
import { checkHasPermission, PERMISSIONS } from 'configs/userRole';

export default function TabConfiguration({task, setTask}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [configuration, setConfiguration] = React.useState("");

  if (!checkHasPermission(PERMISSIONS.READ_KB)) {
    navigate(PATH_NAME.ERROR_403);
  }

  React.useEffect(() => {
    if (task.id) {
      setConfiguration(task.configuration)
    }
  }, [task]);

  const handleCancel = () => {
    setConfiguration(task.configuration);
  }
  const handleSave = async () => {
    const newTask = { ...task, configuration: configuration };
    const res = await tasksServices.TASK.update(newTask);
    if (res.status === 200) {
      dispatch(Message.Success.Show("Updated success"));
      setTask(newTask);
    } else {
      dispatch(Message.Error.Create('Something went wrong'));
    }
  }

  return (
    <div style={{ background: 'white', marginBottom: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'right', padding: '8px' }}>
        <Button variant="light" type="button" className="btn" style={{ marginRight: '8px' }} onClick={handleCancel}>
          Undo
        </Button>
        <Button variant="primary" type="button" className="btn" onClick={handleSave}>
          Save
        </Button>
      </div>
      <TextArea
        change={(value) => { setConfiguration(value) }}
        maxLength={50000}
        value={configuration}
        rows={30}
      />
    </div>
  );
}
