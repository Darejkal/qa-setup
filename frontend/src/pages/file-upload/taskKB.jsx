import React, {useRef, useEffect,useState} from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import tasksServices from 'services/tasksServices';
import { getData } from 'helpers/responseServices';

export default function TaskKB({ setIsLoading, setProgressStr, fetchListFile, KBSelect, setKBSelect }) {
  const [taskSelect, setTaskSelect] = useState({});

  const [listTasks, setListTasks] = React.useState([]);
  const [listKB, setListKB] = React.useState([]);

  useEffect(() => {
    fetchAllTasks();
  }, [])

  const fetchAllTasks = async () => {
    setIsLoading(true);
    setProgressStr('Loading tasks...');
    try {
      const response = await tasksServices.TASK.fetchAll();
      const { data } = getData(response);
      if (response.status === 200) {
        const l = data.map((item) => {
          const kb = item.kb.map((k) => {
            return {
              id: k.id,
              label: k.name,
              value: k.id,
              task: item
            };
          });

          return {
            id: item.id,
            label: item.name,
            kb: kb,
          };
        });
        setListTasks(l);
        setTaskSelect(l[0]);
        if (l[0].kb.length > 0) {
          setListKB(l[0].kb);
          setKBSelect(l[0].kb[0]);
        }
      }

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
    setIsLoading(false);
  }
  const fetchAllKBByTask = async (task) => {
    setIsLoading(true);
    setProgressStr('Loading KB...');
    try {
      const res = await tasksServices.KB.fetchAll(task.id);
      if (res.status === 200) {
        const l = res.data.data.map((item) => {
          return {
            id: item.id,
            label: item.name,
            value: item.id,
            task: task
          };
        });
        setListKB(l);
        if (l.length > 0) {
          setKBSelect(l[0]);
        } else {
          setKBSelect({});
        }
      }
    } catch (error) {
      console.error("Error getting KB:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fw-semibold mb-2">
      <SelectionAutoComplete
        label="Task"
        placeholder="Select Task"
        value={taskSelect}
        options={listTasks}
        onChange={(data) => {
          const taskSelectNew = listTasks.find(item => item.id === data.id);
          // console.log(taskSelectNew);
          setTaskSelect(taskSelectNew);
          setListKB(taskSelectNew.kb);
          setKBSelect(taskSelectNew.kb[0]);
          // fetchAllKBByTask(taskSelect);
        }}
        widthLabel={100}
        isClearable={false}
      />
      <SelectionAutoComplete
        label="Knowledge Base"
        placeholder="Select Knowledge Base"
        value={KBSelect}
        options={listKB}
        onChange={(data) => {
          setKBSelect(data);
          // fetchListFile(KBSelect);
        }}
        widthLabel={100}
        isClearable={false}
      />
    </div>
  );
}
