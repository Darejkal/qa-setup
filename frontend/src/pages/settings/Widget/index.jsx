import React, { useCallback, useMemo, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { MENU } from "configs/menuNavbar";
import useWidgetList from "components/Widget/hooks/useWidgetList";
import useColumns from "components/Widget/hooks/useColumns";
import { getDefaultWidgetValue, getWidgetDataRequest, validateWidgetForm } from "components/Widget/helpers/formHelpers";
import WidgetServices from "services/widgetServices";
import { Message } from "components/Dialog/utils";
import AuditService from "services/auditServices";
import { useDispatch, useSelector } from "react-redux";
import DialogCustom from "components/Dialog/basicDialog";
import { USER_ROLE } from "configs";
import { roleSelector } from "stores/selectors/auth.selector";
import WidgetForm from "components/Widget/component/WidgetForm";
import { getData } from "helpers/responseServices";

const defaultQueryResult = { originalData: {}, formatedData: { fields: [], data: [] }, isError: false };

export default function Widget() {
  const title = MENU.Settings.Widget;

  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);

  const [formData, setFormData] = useState(getDefaultWidgetValue());
  const [validation, setValidation] = useState({});
  const [queryResult, setQueryResult] = useState(defaultQueryResult);

  const [openWidget, setOpenWidget] = useState(false);

  const { isLoading, widgets, layouts, addOrUpdateWidget, refreshWidgets: fetchAll } = useWidgetList();

  const onAdd = () => {
    setFormData(getDefaultWidgetValue());
    setOpenWidget(true);
  };
  const onEdit = (row) => {
    setFormData(row);
    setOpenWidget(true);
  };

  const onDelete = async (dataDelete) => {
    const isInUse = layouts.findIndex((f) => f.widgetId === dataDelete.id) !== -1;
    if (isInUse) {
      dispatch(Message.Error.Delete("Cannot be deleted because it is in use"));
      return;
    }
    try {
      const response = await WidgetServices.deleteById(dataDelete.id);
      const { isSuccess, errorMessage } = getData(response);
      if (isSuccess) {
        fetchAll();
        dispatch(Message.Success.Delete(title));

        AuditService.addADeletionAudit({
          objectId: dataDelete.id,
          objectName: dataDelete.name,
          objectType: "Widget",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };

  const columns = useColumns(onEdit, onDelete);

  const dialogTitle = useMemo(() => {
    if (formData.id) return "Edit Widget";
    return "Create Widget";
  }, [formData]);

  const dialogConfirmButton = useMemo(() => {
    if (formData.id) return "Save";
    return "Create";
  }, [formData]);

  const handleOK = async () => {
    const [isValid, validationData] = validateWidgetForm(formData);
    setValidation(validationData);
    if (!isValid) return;
    const requestParams = getWidgetDataRequest(formData);
    if (formData.id) {
      try {
        const res = await WidgetServices.update(requestParams);
        const { isSuccess, errorMessage } = getData(res);
        if (isSuccess) {
          addOrUpdateWidget(res.data.data);
          handleClose();
          dispatch(Message.Success.Edit(title));
          AuditService.addAModificationAudit({
            objectId: formData.id,
            objectName: formData.name,
            objectType: "Widget",
          });
        } else dispatch(Message.Error.Edit(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show(error.message));
      }
    } else {
      try {
        const res = await WidgetServices.create(requestParams);
        const { isSuccess, errorMessage } = getData(res);
        if (isSuccess) {
          addOrUpdateWidget(res.data.data);
          handleClose();
          dispatch(Message.Success.Create(title));

          AuditService.addACreationAudit({
            objectName: formData.name,
            objectType: "Widget",
          });
        } else dispatch(Message.Error.Create(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show(error.message));
      }
    }
  };

  const handleClose = () => {
    setValidation({});
    setQueryResult(defaultQueryResult);
    setOpenWidget(false);
  };

  const onFormDataChanged = (field, newFormData) => {
    const [, validationData] = validateWidgetForm(newFormData);
    setValidation({ ...validation, [field]: validationData[field] });
    setFormData(newFormData);
  };

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={widgets} isLoading={isLoading} addAction={canWrite() ? () => onAdd() : undefined} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogCustom
        size="lg"
        open={openWidget}
        title={dialogTitle}
        handleConfirm={handleOK}
        handleCancel={handleClose}
        confirmText={dialogConfirmButton}
        dialogClass="widget-form-dialog"
        dialogWrapperClass="widget-form-dialog_wrapper"
      >
        <WidgetForm
          formData={formData}
          onFormDataChanged={onFormDataChanged}
          queryResult={queryResult}
          setQueryResult={setQueryResult}
          validation={validation}
        />
      </DialogCustom>
    </>
  );
}
