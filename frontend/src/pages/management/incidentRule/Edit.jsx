import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PATH_NAME } from "configs";
import { useDispatch, useSelector } from "react-redux";
import { enqueueSnackbarAction } from "stores/actions/app.action";
import incidentRuleServices from "services/incidentRuleServices";
import AuditService from "services/auditServices";
import Condition from "./component/Condition";
import { validateRuleDetails, validateNotification, validateLogSourceType, showErrorWhenChangingLogSourceType } from "./validateCondition";
import { getListGroupDiff, getListGroupSame } from "./component/FieldCondition/utils";
import { NOTIFICATION_SMS, NOTIFICATION_EMAIL, NOTIFICATION_JIRA, DEFAULT_RULE, RULE_TYPE_WHITELIST } from "./constant";
import { getDisplayValues } from "./helpers/conditionDisplayValues";
import { Button, Card, Col, Row } from "react-bootstrap";
import clsx from "clsx";
import Pageheader from "components/pageheader/pageheader";
import InputNumber from "components/input/Number";
import CheckBox from "components/input/CheckBox";
import { InputTab } from "components/input/Object/constants";
import Response from "./component/Response";
import { getFieldsWithLogSourceTypesForIncident, resetFieldsWithLogSourceType } from "stores/actions/fields.action";
import { fieldsSelector } from "stores/selectors/field.selector";
import { Message } from "components/Dialog/utils";

export default function Edit() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fields = useSelector(fieldsSelector);
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [ruleDetails, setRuleDetails] = useState(DEFAULT_RULE);
  const [isLoading, setIsLoading] = useState(false);

  const getNotificationConfig = (ruleDetails) => {
    const tmpNotificationConfig = ruleDetails.response_type;
    const notification_config = { ...ruleDetails.notification_config };
    const arrayCheck = [Number(NOTIFICATION_SMS), Number(NOTIFICATION_EMAIL), Number(NOTIFICATION_JIRA)];
    const result = arrayCheck.filter((ele) => !tmpNotificationConfig.includes(ele));
    result.forEach((filteredEle) => {
      if (arrayCheck.some((ele) => filteredEle === ele)) {
        switch (filteredEle) {
          case Number(NOTIFICATION_SMS):
            notification_config.sms = [];
            break;
          case Number(NOTIFICATION_EMAIL):
            notification_config.email = [];
            break;
          case Number(NOTIFICATION_JIRA):
            notification_config.jira = {
              project_key: "",
              issue_type_name: "",
              issue_type_id: "",
            };
            break;
          default:
            break;
        }
      }
    });

    return notification_config;
  };

  const showSaveMsg = (res) => {
    if (res.data.code !== 2000) {
      if (res.data.field === "secui_rule_content") {
        dispatch(
          enqueueSnackbarAction({
            key: "",
            message: "Condition format error",
            variant: "error",
          })
        );
      } else {
        dispatch(
          enqueueSnackbarAction({
            key: "",
            message: res.data.param1,
            variant: "error",
          })
        );
      }
    } else {
      dispatch(
        enqueueSnackbarAction({
          key: "",
          message: "Saved incident rule successfully",
          variant: "success",
        })
      );
      navigate(`${PATH_NAME.MANAGEMENT_INCIDENT_RULE}`);
    }
  };

  const onSave = async () => {
    try {
      const [isValid, validation] = validateLogSourceType(fields, ruleDetails);
      if (!isValid) {
        let message = Object.values(validation)
          .map((i) => i)
          .join(", ");
        dispatch(Message.Error.Show("Field error at: " + message));
        return;
      }
      const validateNot = validateNotification(ruleDetails);
      if (validateNot.error) {
        dispatch(
          enqueueSnackbarAction({
            key: "",
            message: validateNot.message,
            variant: "error",
          })
        );
        return;
      }

      let conditions = ruleDetails.secui_rule_content;
      if (ruleDetails.type === "STATELESS") {
        conditions = conditions.map((condition) => {
          delete condition.group_by;
          return condition;
        });
      }
      const newRuleDetails = {
        ...ruleDetails,
        log_source_type_list: ruleDetails.log_source_type_list ?? [],
        notification_config: getNotificationConfig(ruleDetails),
        secui_rule_content: conditions,
        asset_list: generateListAssetId(conditions),
        machine_type_list: generateListMachineTypeId(conditions),
        customer_list: generateListCustomerId(conditions),
        network_range_list: generateListNetworkRangeId(conditions),
        machine_list: generateListCustomerMachineId(conditions),
        customer_group_list: generateListCustomerGroupId(conditions),
        reference_set_list: generateListReferenceSetId(ruleDetails),
        group_same: getListGroupSame(ruleDetails.secui_rule_content),
        group_different: getListGroupDiff(ruleDetails.secui_rule_content),
        forward_conf_id: ruleDetails.forward_enable ? ruleDetails.forward_conf_id : 0,
        custom_script_id: ruleDetails.custom_script_enable ? ruleDetails.custom_script_id : null,
        reference_add_field: ruleDetails.reference_add_enable ? ruleDetails.reference_add_field : "",
        reference_add_id: ruleDetails.reference_add_enable ? ruleDetails.reference_add_id : 0,
        reference_remove_field: ruleDetails.reference_remove_enable ? ruleDetails.reference_remove_field : "",
        reference_remove_id: ruleDetails.reference_remove_enable ? ruleDetails.reference_remove_id : 0,
        relation: ruleDetails.type === "COMBINATION" ? ruleDetails.relation : 1,
        enable_rule: ruleDetails.enable_rule ? 1 : 0,
      };
      const validateRule = validateRuleDetails(newRuleDetails);
      if (validateRule.error) {
        dispatch(
          enqueueSnackbarAction({
            key: "",
            message: validateRule.message,
            variant: "error",
          })
        );
        return;
      }
      setIsLoading(true);
      let res = null;
      if (id === null) {
        res = await incidentRuleServices.create(newRuleDetails);
        AuditService.addACreationAudit({
          objectName: newRuleDetails.name,
          objectType: "Incident(Event) Rule",
        });
      } else {
        res = await incidentRuleServices.update({ ...newRuleDetails, id });
        AuditService.addAModificationAudit({
          objectId: id,
          objectName: newRuleDetails.name,
          objectType: "Incident(Event) Rule",
        });
      }

      showSaveMsg(res);
    } catch (error) {
      //
    } finally {
      setIsLoading(false);
    }
  };
  const generateList = (conditions, tab) => {
    const listData = [];
    conditions.map((item) => {
      if (item.tab === tab) {
        let v = item.value;
        if (!Array.isArray(item.value)) {
          v = [item.value];
        }
        v.map((vItem) => {
          if (!listData.includes(vItem)) {
            listData.push(Number(vItem));
          }
        });
      }
    });
    return listData;
  };

  const generateListAssetId = (conditions) => generateList(conditions, InputTab.Asset);
  const generateListMachineTypeId = (conditions) => generateList(conditions, InputTab.MachineType);
  const generateListCustomerId = (conditions) => generateList(conditions, InputTab.Customer);
  const generateListNetworkRangeId = (conditions) => generateList(conditions, InputTab.NetworkRange);
  const generateListCustomerMachineId = (conditions) => generateList(conditions, InputTab.CustomerMachine);
  const generateListCustomerGroupId = (conditions) => generateList(conditions, InputTab.CustomerGroup);

  const generateListReferenceSetId = (ruleDetails) => {
    const conditions = ruleDetails.secui_rule_content;
    const listId = [];
    conditions.map((item) => {
      if (item.tab === InputTab.ReferenceSet) {
        let v = item.value;
        if (!Array.isArray(item.value)) {
          v = [item.value];
        }
        v.map((vItem) => {
          if (!listId.includes(vItem)) {
            listId.push(Number(vItem));
          }
        });
      }
    });
    if (ruleDetails.reference_add_enable && ruleDetails.reference_add_id) {
      listId.push(Number(ruleDetails.reference_add_id));
    }

    if (ruleDetails.reference_remove_enable && ruleDetails.reference_remove_id) {
      listId.push(Number(ruleDetails.reference_remove_id));
    }
    return listId;
  };

  const onCancel = () => {
    navigate(PATH_NAME.MANAGEMENT_INCIDENT_RULE);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const getData = useCallback(async () => {
    if (id === null) {
      return;
    }
    try {
      const ruleData = await incidentRuleServices.fetchById(id);
      if (ruleData.group_same) {
        ruleData.group_same = JSON.parse(ruleData.group_same);
      }
      if (ruleData.group_different) {
        ruleData.group_different = JSON.parse(ruleData.group_different);
      }
      if (ruleData.rule_list) {
        ruleData.rule_list = JSON.parse(ruleData.rule_list);
      }
      if (ruleData.avg_secui_rule_content) {
        ruleData.avg_secui_rule_content = JSON.parse(ruleData.avg_secui_rule_content);
      }
      if (ruleData.two_rule_list_combination_secui_rule_content) {
        ruleData.two_rule_list_combination_secui_rule_content = JSON.parse(ruleData.two_rule_list_combination_secui_rule_content);
      }
      if (ruleData.sum_secui_rule_content) {
        ruleData.sum_secui_rule_content = JSON.parse(ruleData.sum_secui_rule_content);
      }
      if (ruleData.combination_same_fields) {
        ruleData.combination_same_fields = JSON.parse(ruleData.combination_same_fields);
      }
      if (ruleData.combination_diff_fields) {
        ruleData.combination_diff_fields = JSON.parse(ruleData.combination_diff_fields);
      }
      if (ruleData.asset_list) {
        ruleData.asset_list = JSON.parse(ruleData.asset_list);
      }
      if (ruleData.reference_set_list) {
        ruleData.reference_set_list = JSON.parse(ruleData.reference_set_list);
      }
      if (ruleData.log_source_type_list) {
        ruleData.log_source_type_list = JSON.parse(ruleData.log_source_type_list);
      }

      const { secui_rule_content, ...restRuleData } = ruleData;
      const correctedConditions = await getDisplayValues(secui_rule_content);

      setRuleDetails({
        ...restRuleData,
        secui_rule_content: correctedConditions,
      });
      // eslint-disable-next-line no-empty
    } catch (error) {}
  }, [id]);
  useEffect(() => {
    getData();
  }, [getData]);

  useEffect(() => {
    if (Boolean(id) !== Boolean(ruleDetails.id)) return;
    dispatch(getFieldsWithLogSourceTypesForIncident(ruleDetails.log_source_type_list ?? []));
    return () => {
      dispatch(resetFieldsWithLogSourceType());
    };
  }, [id, ruleDetails.id, ruleDetails.log_source_type_list]);

  useEffect(() => {
    if (Boolean(id) !== Boolean(ruleDetails.id) || fields.length === 0) return;
    const [isValid] = validateLogSourceType(fields, ruleDetails);
    if (!isValid) {
      showErrorWhenChangingLogSourceType();
    }
  }, [fields, id, ruleDetails.id]);

  return (
    <>
      <Pageheader
        title={id === null ? "CREATE INCIDENT RULE" : "EDIT INCIDENT RULE"}
        backLinkTitle="Go back list Incident Rule"
        backLink={PATH_NAME.MANAGEMENT_INCIDENT_RULE}
      />
      <Card className="custom-card">
        <Card.Header className=" justify-content-between">
          <Card.Title>Rule Config</Card.Title>
        </Card.Header>
        <Card.Body>
          <Row>
            <Condition data={ruleDetails} update={setRuleDetails} />
            {ruleDetails.type !== RULE_TYPE_WHITELIST && (
              <>
                <Col xl={12} className="mb-2">
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", marginTop: "10px" }}>
                    <p className="fw-semibold mb-0" style={{ width: "200px" }}>
                      Score
                    </p>
                    <InputNumber
                      placeholder="Score"
                      value={ruleDetails.score}
                      onChange={(e) => {
                        let value = Number(e.target.value);
                        if (value > 10) value = 10;
                        if (value < 0) value = 0;
                        setRuleDetails({ ...ruleDetails, score: value });
                      }}
                      onBlur={(e) => {}}
                    />
                  </div>
                </Col>
                <Col xl={12} className="mb-2">
                  <CheckBox
                    label="Register a matched event as an Incident."
                    checked={!!ruleDetails.is_incident}
                    onChange={(check) =>
                      setRuleDetails({
                        ...ruleDetails,
                        is_incident: ruleDetails.is_incident === 0 ? 1 : 0,
                      })
                    }
                  />
                </Col>
              </>
            )}
          </Row>
        </Card.Body>
      </Card>
      <Card className="custom-card">
        <Card.Header className=" justify-content-between">
          <Card.Title>Response Config</Card.Title>
        </Card.Header>
        <Card.Body>
          <Response data={ruleDetails} update={setRuleDetails} />
        </Card.Body>
      </Card>
      <Card className="custom-card">
        <Card.Body className="d-flex justify-content-end btn-list">
          <Button variant="secondary" onClick={() => onCancel()} className="rounded-pill">
            CANCEL
          </Button>
          <Button variant="primary" className={clsx("btn", isLoading && "btn-loader", "rounded-pill")} onClick={() => onSave()}>
            <span className={clsx(isLoading && "me-2")}>{id === null ? "CREATE" : "SAVE"}</span>
            {isLoading && (
              <span className="loading">
                <i className="ri-loader-2-fill fs-16"></i>
              </span>
            )}
          </Button>
        </Card.Body>
      </Card>
    </>
  );
}
