import React, { useCallback, useEffect, useState } from "react";
import { Row, Col, Card, Form } from "react-bootstrap";
import { useDispatch } from "react-redux";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { Message } from "components/Dialog/utils";
import incidentRuleServices from "services/incidentRuleServices";
import AuditService from "services/auditServices";
import { getData } from "helpers/responseServices";
import { COLUMNS_TABLE } from "./constant";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import ConfirmDialog from "components/Dialog/confirmDialog";
import { useNavigate } from "react-router-dom";
import { PATH_NAME } from "configs";

export default function IncidentRule() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);
  const [columns, setColumns] = React.useState([]);
  const [refresh, setRefresh] = React.useState(false);
  const [selectId, setSelectId] = React.useState(0);
  const [isShowDialog, setShowDialog] = React.useState(false);
  const [isShowDialogRegisterAsIncident, setShowDialogRegisterAsIncident] = React.useState(false);
  const [listOperating, setListOperating] = React.useState([]);
  const [isStatusChanging, setIsStatusChanging] = React.useState(false);
  const [isRegisterAsIncidentChanging, setIsRegisterAsIncidentChanging] = React.useState(false);
  const gotoEditPage = useCallback(
    (id) => {
      navigate(`${PATH_NAME.MANAGEMENT_INCIDENT_RULE_EDIT}?id=${id}`);
    },
    [navigate]
  );
  const openPopupChangeStatus = (id) => {
    setSelectId(id);
    setShowDialog(true);
  };
  const openPopupRegisterAsIncident = (id) => {
    setSelectId(id);
    setShowDialogRegisterAsIncident(true);
  };
  const dispatch = useDispatch();

  useEffect(() => {
    async function fetchListServer() {
      setIsLoading(true);
      const params = { page: 1, size: 10000 };
      try {
        const response = await incidentRuleServices.fetchAll(params);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          setListOperating(data);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally {
        setIsLoading(false);
      }
    }
    fetchListServer();
    const updateColumns = [
      ...COLUMNS_TABLE,
      {
        field: "enable_rule",
        headerName: "Status",
        headerAlign: "center",
        align: "center",
        minWidth: 100,
        maxWidth: 100,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row }) => (
          <Form.Check
            type="switch"
            className="form-check-md form-switch"
            id="switch-md"
            checked={row.original.enable_rule === 1}
            onChange={(e) => openPopupChangeStatus(row.original.id)}
          />
        ),
      },
      {
        field: "is_incident",
        headerName: "register as incident",
        headerAlign: "center",
        align: "center",
        minWidth: 200,
        maxWidth: 200,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row }) => (
          <Form.Check
            type="switch"
            className="form-check-md form-switch"
            id="switch-md"
            checked={row.original.is_incident === 1}
            onChange={(e) => openPopupRegisterAsIncident(row.original.id)}
          />
        ),
      },
      {
        field: "action",
        headerName: "Action",
        width: 120,
        headerAlign: "center",
        align: "center",
        disableColumnMenu: true,
        sortable: false,
        filterable: false,
        Cell: ({ row }) => (
          <div className="d-flex justify-content-around">
            <ActionColumn type={ActionType.Edit} action={() => gotoEditPage(row.original.id)} />
          </div>
        ),
      },
    ];

    setColumns(updateColumns);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);
  const getJsonOrDefault = (val) => (val ? JSON.parse(val) : []);
  const changeStatus = async () => {
    const index = listOperating.findIndex((item) => item.id === selectId);
    if (index !== -1) {
      setIsLoading(true);
      setIsStatusChanging(true);
      const val = listOperating[index];
      const ruleEdit = {
        ...val,
        enable_rule: val.enable_rule ? 0 : 1,
        secui_rule_content: getJsonOrDefault(val.secui_rule_content),
        avg_secui_rule_content: getJsonOrDefault(val.avg_secui_rule_content),
        two_rule_list_combination_secui_rule_content: getJsonOrDefault(val.two_rule_list_combination_secui_rule_content),
        sum_secui_rule_content: getJsonOrDefault(val.sum_secui_rule_content),
        response_type: getJsonOrDefault(val.response_type),
        group_different: getJsonOrDefault(val.group_different),
        group_same: getJsonOrDefault(val.group_same),
        rule_list: getJsonOrDefault(val.rule_list),
        notification_config: getJsonOrDefault(val.notification_config),
        combination_same_fields: getJsonOrDefault(val.combination_same_fields),
        combination_diff_fields: getJsonOrDefault(val.combination_diff_fields),
        asset_list: getJsonOrDefault(val.asset_list),
        machine_type_list: getJsonOrDefault(val.machine_type_list),
        customer_list: getJsonOrDefault(val.customer_list),
        network_range_list: getJsonOrDefault(val.network_range_list),
        machine_list: getJsonOrDefault(val.machine_list),
        customer_group_list: getJsonOrDefault(val.customer_group_list),
        reference_set_list: getJsonOrDefault(val.reference_set_list),
        log_source_type_list: getJsonOrDefault(val.log_source_type_list),
      };
      try {
        const res = await incidentRuleServices.update(ruleEdit);

        const { isSuccess } = getData(res);
        if (isSuccess) {
          setRefresh(!refresh);
          dispatch(Message.Success.Show("Update Success"));
          AuditService.addAChangeStatusAudit({
            objectId: ruleEdit.id,
            objectName: ruleEdit.name,
            objectType: "Incident(Event) Rule",
          });
          setShowDialog(false);
        } else {
          dispatch(Message.Error.Show("Update Fail"));
        }
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally {
        setIsStatusChanging(false);
        setShowDialog(false);
        setIsLoading(false);
      }
    }
    setShowDialog(false);
    setIsLoading(false);
  };

  const changeTheRegistration = async () => {
    const index = listOperating.findIndex((item) => item.id === selectId);
    if (index !== -1) {
      setIsLoading(true);
      setIsRegisterAsIncidentChanging(true);
      const val = listOperating[index];
      const ruleEdit = {
        ...val,
        secui_rule_content: getJsonOrDefault(val.secui_rule_content),
        avg_secui_rule_content: getJsonOrDefault(val.avg_secui_rule_content),
        two_rule_list_combination_secui_rule_content: getJsonOrDefault(val.two_rule_list_combination_secui_rule_content),
        sum_secui_rule_content: getJsonOrDefault(val.sum_secui_rule_content),
        response_type: getJsonOrDefault(val.response_type),
        group_different: getJsonOrDefault(val.group_different),
        group_same: getJsonOrDefault(val.group_same),
        rule_list: getJsonOrDefault(val.rule_list),
        notification_config: getJsonOrDefault(val.notification_config),
        combination_same_fields: getJsonOrDefault(val.combination_same_fields),
        combination_diff_fields: getJsonOrDefault(val.combination_diff_fields),
        asset_list: getJsonOrDefault(val.asset_list),
        machine_type_list: getJsonOrDefault(val.machine_type_list),
        customer_list: getJsonOrDefault(val.customer_list),
        network_range_list: getJsonOrDefault(val.network_range_list),
        machine_list: getJsonOrDefault(val.machine_list),
        customer_group_list: getJsonOrDefault(val.customer_group_list),
        reference_set_list: getJsonOrDefault(val.reference_set_list),
        is_incident: val.is_incident ? 0 : 1,
        log_source_type_list: getJsonOrDefault(val.log_source_type_list),
      };
      try {
        const res = await incidentRuleServices.update(ruleEdit);

        const { isSuccess } = getData(res);
        if (isSuccess) {
          setRefresh(!refresh);
          dispatch(Message.Success.Show("Update Success"));
          AuditService.addAChangeStatusAudit({
            objectId: ruleEdit.id,
            objectName: ruleEdit.name,
            objectType: "Incident(Event) Rule",
          });
          setShowDialogRegisterAsIncident(false);
        } else {
          dispatch(Message.Error.Show("Update Fail"));
        }
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally {
        setIsRegisterAsIncidentChanging(false);
        setShowDialogRegisterAsIncident(false);
        setIsLoading(false);
      }
    }
  };

  const addAction = () => {
    navigate(PATH_NAME.MANAGEMENT_INCIDENT_RULE_EDIT);
  };
  return (
    <React.Fragment>
      <Pageheader title="Incident Rule" heading="Management" active="Incident Rule" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable isLoading={isLoading} columns={columns} data={listOperating} addAction={addAction} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <ConfirmDialog
        isLoading={isStatusChanging}
        open={isShowDialog}
        handleCancel={() => setShowDialog(false)}
        confirmAction={changeStatus}
        isShowBody={false}
        confirm={{
          isIconHeader: true,
          iconHeader: "bi bi-exclamation-circle",
          title: "Change status",
          content: "Do you really want to change status",
        }}
        size="sm"
      />
      <ConfirmDialog
        isLoading={isRegisterAsIncidentChanging}
        open={isShowDialogRegisterAsIncident}
        handleCancel={() => setShowDialogRegisterAsIncident(false)}
        confirmAction={changeTheRegistration}
        isShowBody={false}
        confirm={{
          isIconHeader: true,
          iconHeader: "bi bi-exclamation-circle",
          title: "Change the registration",
          content: "Do you really want to change the registration of a mathched event as an incident?",
        }}
        size="sm"
      />
    </React.Fragment>
  );
}
