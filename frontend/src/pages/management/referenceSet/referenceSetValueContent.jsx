import React, { useMemo } from "react";
import _ from "lodash";
import referenceSetServices from "services/referenceSetServices";
import { getData } from "helpers/responseServices";
import { Box } from "@mui/system";
import { useDispatch, useSelector } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { Message } from "components/Dialog/utils";
import { ActionType } from "components/Dialog/constant";
import { roleSelector } from "stores/selectors/auth.selector";
import { USER_ROLE } from "configs";
import { generateRandomString, isIp, isSHA256, isValidURL } from "helpers/string";
import { REFERENCE_SET_VALUE_COLUMNS } from "./constant";
import ServerSidePaginationTable from "components/dataTable/serverSidePaginationTable";
import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import DefaultBtnWIcon from "components/Button/ButtonDefault";

export default function ReferSetValueContent({ isLoading, data, pagination, onPageChange, refresh, isShowActionColumn, referenceSet, readOnly }) {
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR].includes(role);
  }, [role]);

  const [valueInput, setValueInput] = React.useState("");
  const [showPopupEdit, setShowPopupEdit] = React.useState(false);
  const [helperText, setHelperText] = React.useState("");

  const onConfirmDelete = async (id) => {
    if (!id) return;
    try {
      const response = await referenceSetServices.referenceSetValue.deleteValueById(id);
      const { isSuccess, errorMessage } = getData(response);
      if (isSuccess) {
        refresh();
        dispatch(Message.Success.Delete("Reference Set Value"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const columns = useMemo(() => {
    const actionColumn = {
      field: "action",
      headerName: "Action",
      width: 120,
      headerAlign: "center",
      align: "center",
      disableColumnMenu: true,
      sortable: false,
      Cell: (params) => {
        const { row } = params;
        return (
          <ActionColumn
            type={ActionType.Delete}
            action={() => onConfirmDelete(row.original.id)}
            useAutoDialog
            confirmText="Do you want to delete this value?"
          />
        );
      },
    };
    if (isShowActionColumn) {
      return [...REFERENCE_SET_VALUE_COLUMNS, actionColumn];
    }
    return REFERENCE_SET_VALUE_COLUMNS;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onConfirmDelete, isShowActionColumn]);

  const validateValueBasedOnType = (value, type) => {
    let check = true;
    if (type === "ipv4-addr") {
      if (!isIp(value)) {
        setHelperText("Not ipv4-addr");
        check = false;
      }
    }
    if (type === "url") {
      if (!isValidURL(value)) {
        setHelperText("Not url");
        check = false;
      }
    }
    if (type === "sha256") {
      if (!isSHA256(value)) {
        setHelperText("Not sha256");
        check = false;
      }
    }
    if (type === "number") {
      const regex = /^\d+$/;
      if (!regex.test(value)) {
        setHelperText("Not number");
        check = false;
      }
    }
    return check;
  };

  const onOkDialog = async () => {
    if (!validateValueBasedOnType(valueInput, referenceSet.type)) return;
    const val = _.clone(data);
    const index = val.findIndex((item) => item.value === valueInput);
    if (index !== -1) {
      setHelperText("The value entered is already registered");
      return;
    }
    const dataValue = {
      id_str: `${referenceSet.type}--${generateRandomString(32)}`,
      type: referenceSet.type,
      value: valueInput,
      reference_set_id: referenceSet.id,
    };
    try {
      const res = await referenceSetServices.referenceSetValue.create(dataValue);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        close();
        refresh();
        dispatch(Message.Success.Create("Value"));
      } else {
        dispatch(Message.Error.Show(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  const handleEnter = (event) => {
    if (event.key === "Enter") {
      onOkDialog();
    }
  };

  const close = () => {
    setHelperText("");
    setShowPopupEdit(false);
    setValueInput("");
  };
  const [rowSelected, setRowSelected] = React.useState(null);
  const handleChangeValue = (event) => {
    setHelperText("");
    setValueInput(event.target.value);
  };
  return (
    <>
      {canWrite() && readOnly !== 1 && (
        <Box sx={{ display: "flex", justifyContent: "end", marginBottom: "10px" }}>
          <DefaultBtnWIcon action={() => setShowPopupEdit(true)} content="add" />
        </Box>
      )}
      <ServerSidePaginationTable
        isShowFilter={false}
        columns={columns}
        data={data}
        addAction={() => setShowPopupEdit(true)}
        isLoading={isLoading}
        onPaginationChange={onPageChange}
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
        }}
        onRowClick={(dataRow) => setRowSelected(dataRow)}
      />
      <ActionDialog
        isBackDrop={true}
        isLoading={isLoading}
        open={showPopupEdit}
        title="Value"
        type={ActionType.Create}
        handleCancel={close}
        handleConfirm={onOkDialog}
      >
        <InputEL
          value={valueInput}
          label="Value"
          // change={(event) => setValueInput(event.target.value)}
          change={handleChangeValue}
          error={!!helperText}
          helperText={helperText}
          placeholder="Enter Reference Set Value"
        />
      </ActionDialog>
    </>
  );
}
