import React, {useRef, useEffect,useState} from "react";
import { Dropdown } from "react-bootstrap";

import LoadingDialog from "components/Dialog/loading";
import tasksServices from 'services/tasksServices';
import { getData } from 'helpers/responseServices';
import "../styles.scss";

const keySaveTask = 'local_task';
const keySaveKB = 'local_kb';

export default function Header({ setting, setSetting, KBSelect, setKBSelect, taskSelect, setTaskSelect }) {
  const [listTask, setListTasks] = React.useState([]);
  const [listKB, setListKB] = React.useState([]);

  const [isLoading, setIsLoading] = React.useState(false);
  const [progressStr, setProgressStr] = React.useState('');

  const fetchAllTasks = async () => {
    setIsLoading(true);
    setProgressStr('Loading tasks...');
    try {
      const response = await tasksServices.TASK.fetchAll();
      const { data } = getData(response);
      if (response.status === 200) {
        const l = data.map((item) => {
          return {
            id: item.id,
            label: item.name,
            action: item.action,
            template: item.template,
            kb: item.kb
          };
        });
        setListTasks(l);
        if (l.length > 0) {
          const localTask = localStorage.getItem(keySaveTask);
          if (localTask) {
            const task = l.find((t) => t.id === parseInt(localTask));
            setTaskSelect(task);
          } else {
            setTaskSelect(l[0]);
          }
        }
        setKBSelect({});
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
        const listKbServer = res.data.data.map((item) => {
          return {
            id: item.id,
            label: item.name,
            value: item.id,
            task: task
          };
        });
        setListKB(listKbServer);
        if (listKbServer.length > 0) {
          const localKB = localStorage.getItem(keySaveKB);
          let kbLocal = listKbServer.find((t) => t.id === parseInt(localKB));
          if (kbLocal) {
            setKBSelect(kbLocal);
          } else {
            setKBSelect(listKbServer[0]);
          }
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

  useEffect(() => {
    fetchAllTasks();
  }, [])
  useEffect(() => {
    if (taskSelect.id) {
      fetchAllKBByTask(taskSelect);
      const key = 'local_report_' + taskSelect.id;

      const localReport = localStorage.getItem(key);
      if (localReport) {
        setSetting({ ...setting, reportStr: localReport });
      } else {
        setSetting({ ...setting, reportStr: taskSelect.template ?? '' });
      }
    }
  }, [taskSelect]);

  const handleTaskSelect = (taskId) => {
    const task = listTask.find((t) => parseInt(t.id) === parseInt(taskId));
    setTaskSelect(task);
    localStorage.setItem(keySaveTask, taskId);
  };
  const handleKBSelect = (kbId) => {
    const kb = listKB.find((t) => parseInt(t.id) === parseInt(kbId));
    setKBSelect(kb);
    localStorage.setItem(keySaveKB, kbId);
  };
  const handleChangeOnlineSearch = () => {
    setSetting({ ...setting, is_online_search_enabled: setting.is_online_search_enabled ? false : true });
    localStorage.setItem('is_online_search_enabled', setting.is_online_search_enabled ? '' : 1);
  }

  return (
    <div className="flex-fill" style={{ display: "flex" }}>
      <Dropdown className="dropdown" onSelect={handleTaskSelect}>
        <Dropdown.Toggle variant="secondary-light" className="btn-wave waves-light no-caret dropdown" type="button">
          {taskSelect.label} <i className="ri-arrow-drop-down-line"></i>
        </Dropdown.Toggle>
        <Dropdown.Menu>
          {listTask.map((task) => (
            <Dropdown.Item key={task.id} eventKey={task.id}>
              {task.label}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown>&nbsp;
      <Dropdown className="dropdown" onSelect={handleKBSelect}>
        <Dropdown.Toggle variant="secondary-light" className="btn-wave waves-light no-caret dropdown" type="button">
          {KBSelect.label} <i className="ri-arrow-drop-down-line"></i>
        </Dropdown.Toggle>
        <Dropdown.Menu>
          {listKB.map((kb) => (
            <Dropdown.Item key={kb.id} eventKey={kb.id}>
              {kb.label}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown>
      <button
        onClick={handleChangeOnlineSearch}
        className={`btn btn-${setting.is_online_search_enabled ? "primary" : "default"} btn-sm`}
        style={{ marginLeft: "10px"}} title="Internet"
      >
        <i className="ri-global-fill" style={{ fontSize: "18px" }}></i>
      </button>
      {setting.more_context.length > 0 && (
        <div
          className="dropdown bg-primary"
          style={{ marginLeft: "10px", padding: "8px", color: "white", isplay: "flex", alignItems: "center", paddingRight: "20px" }}
        >
          <div
            title={setting.more_context.join(" > ")}
            aria-current="page"
            className="breadcrumb-item active text-title-truncate-1"
            style={{ color: "white" }}
          >
            Focus on: {setting.more_context.join(" > ")}
          </div>
          <i
            onClick={() => setSetting({ ...setting, more_context: [] })}
            role="button"
            className="bi bi-x-lg"
            style={{ position: "absolute", top: "5px", right: "5px" }}
          ></i>
        </div>
      )}

      <LoadingDialog open={isLoading} title="Progress" >
        <div className="text-center">
            <span>{ progressStr }</span>
        </div>
      </LoadingDialog>
    </div>
  );
}
