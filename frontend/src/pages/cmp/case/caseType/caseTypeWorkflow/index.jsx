import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import WorkflowStatusService from "services/caseTypeServiceFolder/workflowStatusServices";
import TextInput from "components/input/WithLabel/TextInput";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { WORKFLOW_STATUS } from "../constant";

export default function CaseTypeWorkflow({ onChangeStatus }) {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const [listStatus, setListStatus] = useState([])
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const handleChangeName = async (value, row, tableData) => {
    const { original, index } = row;
    const fields = [...tableData];
    try {
      fields[index].nameError = null;
      fields[index].name_origin = fields[index].name;
      fields[index].name = value;
      setListStatus(fields);
      setIsLoading(true);
      if (!original.id) {
        const create = await WorkflowStatusService.create({
          name: value,
          isStart: fields[index].isStart,
          isEnd: fields[index].isEnd,
          caseTypeId : parseInt(id),
        });
        const { data } = getData(create);
        fields[index].id = data.id;
        setListStatus(fields);
        onChangeStatus();
        return true;
      } else {
        await WorkflowStatusService.update({
          id: original.id,
          name: value,
          isStart: fields[index].isStart,
          isEnd: fields[index].isEnd,
          caseTypeId : parseInt(id),
        });
        onChangeStatus();
        return true;
      }
    } catch (err) {
      const message = err?.response?.data?.message || "Update name error";
      fields[index].nameError = message;
      fields[index].name = fields[index].name_origin;
      setListStatus(fields);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const onCancelName = (row, data) => {
    if (!row.original.id) {
      handleConfirmDelete(row.original.id, data, row)
      return;
    }
    const { index } = row;
    const fields = [...data];
    fields[index].name = fields[index].name_origin;
    fields[index].nameError = null;
    setListStatus(fields);
  }

  const columns = useMemo(() => {
    const nameColumn = WORKFLOW_STATUS.find((c) => c.field === "name");
    nameColumn.Cell = ({ row, data }) => {
      return (
        <TextInput
          value={row.original.name}
          change={(event) => handleChangeName(event, row, data)}
          helperText={row.original.nameError ?? null}
          onCancel={() => onCancelName(row, data)}
        />
      );
    };
    return [
      ...WORKFLOW_STATUS,
      {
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
                useAutoDialog={true}
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, data, row)}
              />
            </div>
          );
        },
      },
    ];
  }, []);
  const handleConfirmDelete = async (id, tableData, row) => {
    if (!id) {
      const { index } = row;
      const fields = [...tableData];
      fields.splice(index, 1);
      setListStatus(fields);
      return;
    }
    setIsLoading(true);
    try {
      const res = await WorkflowStatusService.delete(row.id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        const list = tableData.filter((item) => item.id !== id);
        setListStatus(list);
        onChangeStatus();
        dispatch(Message.Success.Delete("Status"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  };
  const handleAddRow = () => {
    const list = [
      ...listStatus,
      { name: "", nameError: "", isStart: false, isEnd: false },
    ];
    setListStatus(list);
  };
  const action = [
    { action: !isLoading ? handleAddRow : '', buttonTitle: 'Add' }
  ];
  const fetchAllListStatus = async () => {
    const params = {
      caseTypeId: Number(id)
    }
    const listStatus = await WorkflowStatusService.getListStatus(params);
    setListStatus(listStatus);
  };
  useEffect(() => {
    fetchAllListStatus();
  }, []);
  return (
    <Row>
      <Col xl={12}>
        <div className="table-responsive">
          <BasicTable showFooter={false} columns={columns} data={listStatus} isLoading={isLoading} actions={action} />
        </div>
      </Col>
    </Row>
  );
}
