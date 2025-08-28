import React, { useCallback, useMemo, useState } from "react";
import { getData } from "helpers/responseServices";
import { Card, Col, Row } from "react-bootstrap";
import LogConfigServices from "services/logConfigServices";
import AuditService from "services/auditServices";
import { BasicTable } from "components/dataTable/basicTable";
import DialogConfirmDelete from "components/Dialog/confirmDelete";
import DialogCustom from "components/Dialog/basicDialog";
import Pageheader from "components/pageheader/pageheader";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { USER_ROLE } from "configs";
import { Message } from "components/Dialog/utils";
import { MENU } from "configs/menuNavbar";
import useLogConfigList from "./hooks/useLogConfigList";
import { getDataRequest, getDefaultValue, validateForm } from "./helper";
import useColumns from "./hooks/useColumns";
import LogConfigForm from "./components/LogConfigForm";

const LogConfig = () => {
  const title = MENU.Settings.LogConfig;
  const dispatch = useDispatch();
  const [formData, setFormData] = useState(getDefaultValue());
  const [validation, setValidation] = useState({});
  const [openConfig, setOpenConfig] = useState(false);
  const [isDetailView, setIsDetailView] = useState(false);
  const [isShowDeletePopup, setIsShowDeletePopup] = useState(false);
  const [dataDelete, setDataDelete] = useState({});

  const role = useSelector(roleSelector);
  const canWrite = useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  const { isLoading, configs, fetchAllConfigs: fetchAll } = useLogConfigList();

  const onAdd = () => {
    setFormData(() => getDefaultValue());
    setIsDetailView(() => false);
    setOpenConfig(true);
  };
  const onEdit = (row) => {
    setFormData(() => row);
    setIsDetailView(() => false);
    setOpenConfig(true);
  };
  const onDetail = (row) => {
    setFormData(() => row);
    setIsDetailView(() => true);
    setOpenConfig(true);
  };
  const onDelete = (row) => {
    setDataDelete(() => row);
    setIsShowDeletePopup(true);
  };

  const handleClose = () => {
    setValidation({});
    setOpenConfig(false);
  };

  const onConfirmDelete = async () => {
    try {
      const response = await LogConfigServices.deleteById(dataDelete.id);
      const { isSuccess, errorMessage } = getData(response);
      if (isSuccess) {
        fetchAll();
        setIsShowDeletePopup(false);
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: dataDelete.id,
          objectName: dataDelete.name,
          objectType: "Log Config",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const confirmAction = async () => {
    const [isValid, validationData] = validateForm(formData);
    setValidation(validationData);
    if (!isValid) return;
    const requstParams = getDataRequest(formData);
    if (formData.id) {
      try {
        const res = await LogConfigServices.update(requstParams);
        const { isSuccess, errorMessage } = getData(res);
        if (isSuccess) {
          fetchAll();
          handleClose();
          dispatch(Message.Success.Edit(title));
          AuditService.addAModificationAudit({
            objectId: requstParams.id,
            objectName: requstParams.name,
            objectType: "Log Config",
          });
        } else dispatch(Message.Error.Edit(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    } else {
      try {
        const res = await LogConfigServices.create(requstParams);
        const { isSuccess, errorMessage } = getData(res);
        if (isSuccess) {
          fetchAll();
          handleClose();
          dispatch(Message.Success.Create(title));
          AuditService.addACreationAudit({
            objectName: requstParams.name,
            objectType: "Log Config",
          });
        } else dispatch(Message.Error.Create(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    }
  };

  const onFormDataChanged = (field, newFormData) => {
    const [, validationData] = validateForm(newFormData);
    setValidation({ ...validation, [field]: validationData[field] });
    setFormData(newFormData);
  };

  const columns = useColumns(onEdit, onDelete, onDetail);

  const dialogTitle = useMemo(() => {
    if (isDetailView) return "Log Config Details";
    if (formData.id) return "Edit Log Config";
    return "Create Log Config";
  }, [isDetailView, formData]);

  return (
    <React.Fragment>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  searchKeys={["id", "name", "customer", "interval", "bookmark_on", "log_connector_type_id", "next_update_at"]}
                  columns={columns}
                  data={configs}
                  isLoading={isLoading}
                  pageSizeOptions={[10, 20, 50]}
                  addAction={canWrite() ? () => onAdd() : undefined}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogCustom
        open={openConfig}
        title={dialogTitle}
        handleConfirm={isDetailView ? "" : confirmAction}
        handleCancel={handleClose}
        confirmText={isDetailView ? "" : "Save"}
      >
        <LogConfigForm formData={formData} onFormDataChanged={onFormDataChanged} validation={validation} isDetailView={isDetailView} />
      </DialogCustom>
      <DialogConfirmDelete
        open={isShowDeletePopup}
        title="Confirm Delete"
        content="Do you want to delete this config?"
        cancel={() => setIsShowDeletePopup(false)}
        onConfirm={onConfirmDelete}
        width="350px"
      />
    </React.Fragment>
  );
};

export default LogConfig;
