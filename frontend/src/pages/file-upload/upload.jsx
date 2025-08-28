import React, { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import FileService from "services/fileService";
import { BasicTable } from "components/dataTable/basicTable";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import { checkHasPermission, PERMISSIONS } from "configs/userRole";

export default function Upload({ KBSelect, listFile, fetchListFile, isLoading, setIsLoading, setProgressStr }) {
  const navigate = useNavigate();
  if (!checkHasPermission(PERMISSIONS.READ_FILES)) {
    navigate(PATH_NAME.ERROR_403);
  }
  const fileInputRef = useRef(null);

  const handleUpload = async (e) => {
    if (isLoading) {
      return;
    }
    try {
      setIsLoading(true);
      setProgressStr("Uploading...");
      let files = e.target.files;
      const listTaskId = [];
      const uploadPromises = Array.from(files).map(async (f) => {
        const formData = new FormData();
        formData.append("file", f);
        formData.append("space_id", `KB_${KBSelect.id}`);
        const res = await FileService.upload(formData, KBSelect);
        listTaskId.push(res.data.task_id);
      });
      await Promise.all(uploadPromises);

      setProgressStr("Indexing...");
      await waitUntilAllTasksDone(listTaskId);

      setProgressStr("Fetching files...");
      await fetchListFile(KBSelect);
    } catch (error) {
      console.error("Error uploading file:", error);
    } finally {
      e.target.value = null;
      setIsLoading(false);
    }
  };

  const waitUntilAllTasksDone = async (listTaskId) => {
    const doneFlags = new Array(listTaskId.length).fill(false);
    const checkTaskStatus = async (taskId,index) => {
      if(doneFlags[index]){
        return true;
      }
      const res = await FileService.taskStatus(taskId, KBSelect);
      const stt = res.data.task_status;
      if (stt === "SUCCESS") {
        FileService.saveFile(res.data.task_result.metadata.filename, KBSelect);
        doneFlags[index]=true;
      }
      if (stt === "Failure") {
        console.error("Error uploading file:", res.data.task_result);
        return true;
      }

      return stt === "SUCCESS";
    };

    let isAllDone = false;
    while (!isAllDone) {
      await new Promise((resolve) => setTimeout(resolve, 5000));
      let arr_of_bools=await Promise.all(listTaskId.map(checkTaskStatus))
      let numberOfTaskDone=arr_of_bools.filter(Boolean).length;
      setProgressStr(`Uploading ${numberOfTaskDone}/${listTaskId.length}...`)
      isAllDone = arr_of_bools.every((r) => r);
    }
  }

  const handleDelete = async (item) => {
    if (isLoading) {
      return;
    }
    try {
      setIsLoading(true);
      setProgressStr("Deleting...");
      await FileService.deleteFile(item.value, item.kbId);
      await FileService.deleteFileById(item.id);
      setProgressStr("Fetching files...");
      await fetchListFile({id: item.kbId})
    } catch (error) {
      console.error("Error deleting file:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const columns = useMemo(() => {
    const columns = [
      {
      field: "value",
      headerName: "Name",
      headerAlign: "left",
      align: "left",
      width: 900,
      filterable: false,
      disableColumnMenu: true,
      sortable: true,
      },
    ];

    if (checkHasPermission(PERMISSIONS.WRITE_FILES)) {
      columns.push({
      field: "action",
      headerName: "Action",
      width: 100,
      headerAlign: "left",
      align: "left",
      disableColumnMenu: true,
      sortable: false,
      Cell: ({ row }) => {
        return (
        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
          <ActionColumn
          type={ActionType.Delete}
          action={() => {
            handleDelete(row.original);
          }}
          useAutoDialog
          confirmText={`Do you want to delete this file?`}
          />
        </div>
        );
      },
      });
    }

    return columns;
  }, []);

  useEffect(() => {
    if (KBSelect && KBSelect.id) {
      fetchListFile(KBSelect);
    }
  }, [KBSelect]);

  return (
    <div>
      <BasicTable
        columns={columns}
        data={listFile}
        actions={checkHasPermission(PERMISSIONS.WRITE_FILES) ? [{ action: () => fileInputRef.current.click(), buttonTitle: 'Upload' }] : []}
        page={1}
        limit={50}
      // onPageChange={onPageChange}
      // onPageSizeChange={onPageSizeChange}
      />
      <input
        multiple={true}
        className="d-none"
        type="file"
        ref={fileInputRef}
        onChange={handleUpload}
        // accept=".pdf,*"
      ></input>
    </div>
  );
}
