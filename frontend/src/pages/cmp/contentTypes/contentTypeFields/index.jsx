import React, { useEffect, useMemo, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import FieldDialog from "./Dialog";
import { FIELD_TYPE_OPTIONS } from "./constant";
import ContentTypeFieldService from "services/contentTypeFieldServices";
import TextInput from "components/input/WithLabel/TextInput";
import SingleSelect from "components/input/WithLabel/SingleSelect";

export default function ContentTypeFields({ contentTypeFields, contentTypeId }) {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [fieldList, setFieldList] = useState([]);

  const columns = useMemo(() => {
    return [
      // ...CONTENT_TYPE_FIELD_COLUMNS,
      {
        field: "name",
        headerName: "Field Name",
        headerAlign: "left",
        align: "left",
        width: 500,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row, data }) => {
          return (
            <div
              style={{ display: "flex", gap: "8px", justifyContent: "center" }}
            >
              <TextInput
                value={row.original.name}
                change={(event) => handleFieldNameChange(event, row, data)}
                helperText={row.original.nameError ?? null}
                onCancel={() => !row.original.id && handleConfirmDelete(row.original.id, data, row)}
              />
            </div>
          );
        },
      },
      {
        field: "type",
        headerName: "Field Type",
        headerAlign: "left",
        align: "left",
        width: 400,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row, data }) => {
          row.original.selected = FIELD_TYPE_OPTIONS.find(
            (item) => item.id === row.original.type
          );
          return (
            <div
              style={{ display: "flex", gap: "8px", justifyContent: "center" }}
            >
              <SingleSelect
                listOptions={FIELD_TYPE_OPTIONS}
                selected={row.original.selected}
                onSelect={(value) => handleFieldTypeChange(value, row, data)}
                helperText={row.original.typeError}
              />
            </div>
          );
        },
      },
      {
        field: "action",
        headerName: "Action",
        width: 10,
        headerAlign: "left",
        align: "left",
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row, data }) => {
          return (
            <div
              style={{ display: "flex", gap: "8px", justifyContent: "center" }}
            >
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, data, row)}
                useAutoDialog
                confirmText={`Do you want to delete this Content Type?`}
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
      setFieldList(fields);
      return;
    }
    try {
      const res = await ContentTypeFieldService.deleteById(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        const list = tableData.filter((item) => item.id !== id);
        setFieldList(list);
        dispatch(Message.Success.Delete("Content type field"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };

  const addNewRow = () => {
    const list = [
      ...fieldList,
      {
        name: "",
        nameError: "",
        type: "string",
      },
    ];
    setFieldList(list);
  };

  const handleFieldNameChange = async (value, row, tableData) => {
    const { original, index } = row;
    const fields = [...tableData];
    fields[index].nameError = null;
    fields[index].name_origin = fields[index].name;
    fields[index].name = value;
    setFieldList(fields);
    setIsLoading(true);

    try {
      fields[index].nameError = null;
      fields[index].name = value;
      setFieldList(fields);
      setIsLoading(true);
      if (!original.id) {
        const create = await ContentTypeFieldService.create({
          name: value,
          type: fields[index].type,
          contentTypeId: parseInt(contentTypeId),
        });
        const { data } = getData(create);
        fields[index].id = data.id;
        setFieldList(fields);
        return true;
      } else {
        await ContentTypeFieldService.update(original.id, {
          name: value,
          type: fields[index].type,
          contentTypeId: parseInt(contentTypeId),
        });
        return true;
      }
    } catch (err) {
      const message = err?.response?.data?.message || "Update name error";
      fields[index].nameError = message;
      fields[index].name = fields[index].name_origin;
      setFieldList(fields);
      return false
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldTypeChange = async (value, row, tableData) => {
    const { original, index } = row;
    const fields = [...tableData];
    if (original.id && original.type !== value.id) {
      fields[index].type = value.id;
      setFieldList(fields);
      original.selected = FIELD_TYPE_OPTIONS.find((item) => item.id === value);
      setIsLoading(true);
      try {
        await ContentTypeFieldService.update(original.id, {
          name: original.name,
          type: fields[index].type,
          contentTypeId: parseInt(contentTypeId),
        });
      } catch (err) {
        const message =
          err?.response?.data?.errorMessage || "Update type error";
        fields[index].typeError = message;
        setFieldList(fields);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const settingAction = [
    { action: addNewRow, buttonTitle: "Add", variant: "primary" },
  ];

  useEffect(() => {
    if (contentTypeFields) {
      setFieldList([...contentTypeFields]);
    }
  }, [contentTypeFields]);

  return (
    <Row>
      <Col xl={12}>
        <Card className="custom-card">
          <Card.Body>
            <div className="table-responsive">
              <BasicTable
                columns={columns}
                data={fieldList}
                isLoading={isLoading}
                actions={settingAction}
                showFooter={false}
                onPageChange={() => {
                  debugger;
                }}
              />
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
