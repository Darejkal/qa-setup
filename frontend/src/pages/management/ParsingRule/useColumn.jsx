import React, { useEffect, useMemo, useState } from "react";
import MachineTypeServices from "services/machineTypeServices";
import { useDispatch } from "react-redux";
import { Form } from "react-bootstrap";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { MENU } from "configs/menuNavbar";

const useColumn = (onDetail, onDelete) => {
  const title = MENU.Management.LogParsingRule;
  const dispatch = useDispatch();
  const [listMachineType, setListMachineType] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await MachineTypeServices.fetchAll();
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          const formatMachineType = data
            ? data.map((item) => {
                return {
                  id: item.id,
                  label: item.name,
                  name: item.name,
                };
              })
            : [];
          setListMachineType(formatMachineType);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show(error.message));
      }
    };
    fetchData();
  }, []);

  const columns = useMemo(
    () => [
      {
        field: "name",
        headerName: "Name",
        headerAlign: "left",
        align: "left",
        minWidth: 150,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "machine_type_id",
        headerName: "Log source type",
        headerAlign: "left",
        align: "left",
        minWidth: 120,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        accessor: (props) => {
          const machine_type = listMachineType.find((f) => f.id === props.machine_type_id);
          return machine_type?.name;
        },
      },
      {
        field: "is_preprocessor",
        headerName: "is for preprocess",
        headerAlign: "left",
        align: "left",
        // minWidth: 120,
        width: 200,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row }) =>
          row.original.is_preprocessor === 1 && (
            <Form.Check className="form-check-md d-flex align-items-center" disabled label="" checked={row.original.is_preprocessor === 1} readOnly />
          ),
      },
      {
        field: "action",
        headerName: "Action",
        width: 120,
        headerAlign: "left",
        align: "left",
        disableColumnMenu: true,
        sortable: false,
        filterable: false,
        Cell: (params) => {
          return (
            <div className="hstack gap-2">
              <ActionColumn type={ActionType.Details} action={() => onDetail(params.row.original)} />
              <ActionColumn
                type={ActionType.Delete}
                action={() => onDelete(params.row.original)}
                useAutoDialog
                confirmText={`Do you want to delete this ${title}?`}
              />
            </div>
          );
        },
      },
    ],
    [onDetail, onDelete]
  );
  return columns;
};

export default useColumn;
