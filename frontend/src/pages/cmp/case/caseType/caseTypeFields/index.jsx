import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { dataType, FIELDS_TYPE_COLUMNS } from "../constant";
import FieldsService from "services/caseTypeServiceFolder/FieldsService";
import TextInput from "components/input/WithLabel/TextInput";
import SingleSelect from "components/input/WithLabel/SingleSelect";

export default function CaseTypeFields({ caseFields }) {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [caseFieldList, setCaseFieldList] = React.useState([]);

  const handleAddRow = () => {
    const list = [
      ...caseFieldList,
      {
        name: "",
        nameError: "",
        type: "string",
      },
    ];
    setCaseFieldList(list);
  };

  const handleFieldNameChange = async (value, row, tableData) => {
    const { original, index } = row;
    const fields = [...tableData];
    try {
      fields[index].nameError = null;
      fields[index].name_origin = fields[index].name;
      fields[index].name = value;
      setCaseFieldList(fields);
      setIsLoading(true);
      if (!original.id) {
        const create = await FieldsService.create({
          name: value,
          type: fields[index].type,
          caseTypeId : parseInt(id),
        });
        const { data } = getData(create);
        fields[index].id = data.id;
        setCaseFieldList(fields);
        return true;
      } else {
        await FieldsService.update({
          id: original.id,
          name: value,
          type: fields[index].type,
          caseTypeId : parseInt(id),
        });
        return true;
      }
    } catch (err) {
      const message = err?.response?.data?.message || "Update name error";
      fields[index].nameError = message;
      fields[index].name = fields[index].name_origin;
      setCaseFieldList(fields);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldTypeChange = async (value, row, tableData) => {
    const { original, index } = row;
    const fields = [...tableData];
    fields[index].type = value.label;
    setCaseFieldList(fields);
    const payload = {
      id: original?.id,
      name: original.name,
      type: fields[index].type.includes("Date Time") ? "datetime" : fields[index].type,
      caseTypeId: Number(id)
    }
    if (original.id && original.type !== value.id) {
      setIsLoading(true);
      try {
        await FieldsService.update(payload);
      } catch (err) {
        const message =
          err?.response?.data?.errorMessage || "Update type error";
        fields[index].typeError = message;
        setCaseFieldList(fields);
      } finally {
        setIsLoading(false);
      }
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
    setCaseFieldList(fields);
  }

  const columns = useMemo(() => {
    const nameColumn = FIELDS_TYPE_COLUMNS.find((c) => c.field === "name");
    const typeColumn = FIELDS_TYPE_COLUMNS.find((c) => c.field === "type");
    nameColumn.Cell = ({ row, data }) => {
      return (
        <TextInput
          value={row.original.name}
          change={(event) => handleFieldNameChange(event, row, data)}
          helperText={row.original.nameError ?? null}
          onCancel={() => onCancelName(row, data)}
        />
      );
    };
    typeColumn.Cell = ({ row, data }) => {
      const foundType = dataType.find(item => item.label === row.original.type) || dataType[0];
      return (
        <SingleSelect
          selected={foundType}
          listOptions={dataType}
          onSelect={(value) => handleFieldTypeChange(value, row, data)}
        />
      );
    };
    return [
      ...FIELDS_TYPE_COLUMNS,
      {
        field: "action",
        headerName: "Action",
        width: 100,
        headerAlign: "left",
        align: "left",
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row, data }) => {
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
      setCaseFieldList(fields);
      return;
    }
    try {
      const res = await FieldsService.delete(row.id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        const list = tableData.filter((item) => item.id !== id);
        setCaseFieldList(list);
        dispatch(Message.Success.Delete("Field"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };

  const action = [
    { action: () => handleAddRow(), buttonTitle: 'Add' }
  ]
  useEffect(() => {
    if (caseFields) {
      setCaseFieldList(caseFields)
      localStorage.setItem('caseFieldList', JSON.stringify(caseFields));
    };
  }, [caseFields]);

  return (
    <Row>
      <Col xl={12}>
        <div className="table-responsive">
          <BasicTable showFooter={false} columns={columns} data={caseFieldList} isLoading={isLoading} actions={action} />
        </div>
      </Col>
    </Row>
  );
}
