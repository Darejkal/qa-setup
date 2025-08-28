import Swal from "sweetalert2";
import {
  OPERATOR_BETWEEN,
  OPERATOR_IN,
  OPERATOR_NOTIN,
  NOTIFICATION_SMS,
  NOTIFICATION_EMAIL,
  NOTIFICATION_JIRA,
  RULE_TYPE_COMBINATION,
  RULE_TYPE_SUM_EVENT_IN_TIME,
  RULE_TYPE_STATE_FUL,
  RULE_TYPE_STATE_LESS,
  RULE_TYPE_WHITELIST,
  RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME,
  RULE_TYPE_WINDOW,
} from "./constant";

const spiltToArray = (value) => {
  return Array.isArray(value) ? value : value.split(",");
};
const validateBetweenValues = (values) => {
  return values.every(Number) && Number(values[0]) < Number(values[1]);
};
const getBetweenErrorMessage = (values) => {
  const isValidNumber = (value) => !isNaN(value);
  if (values.length !== 2) {
    return 'There are only 2 values separated by ","';
  }

  if (isValidNumber(values[0]) || isValidNumber(values[1])) {
    return "Values must be numbers";
  }

  return "The first value must be less than the second value";
};
export const validateCondition = (conditions) => {
  let messageError = "";
  let errorCondition = false;
  const newConditions = conditions.map((condition) => {
    if (condition.operator === OPERATOR_IN || condition.operator === OPERATOR_NOTIN) {
      condition.value = spiltToArray(condition.value);
    }
    if (condition.operator === OPERATOR_BETWEEN) {
      const values = spiltToArray(condition.value);
      if (values.length !== 2 || !validateBetweenValues(values)) {
        errorCondition = true;
        messageError = getBetweenErrorMessage(values);
      }
    }
    return { ...condition };
  });
  return {
    error: errorCondition,
    message: messageError,
    conditions: newConditions,
  };
};

export const validateRuleDetails = (ruleDetails) => {
  let messageError = "";
  let errorRuleDetails = false;
  if (ruleDetails.name.length > 255) {
    messageError = "The length of the rule name must be less than or equal to 255 characters.";
    errorRuleDetails = true;
  }
  if (ruleDetails.name === "") {
    messageError = "Rule name cannot be empty.";
    errorRuleDetails = true;
  }
  if (ruleDetails.type === RULE_TYPE_COMBINATION && ruleDetails.rule_list.length === 0) {
    messageError = "Combination Rules at leat 1 window rule";
    errorRuleDetails = true;
  }
  if (ruleDetails.type === RULE_TYPE_SUM_EVENT_IN_TIME) {
    //
  }
  if ([RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WHITELIST].includes(ruleDetails.type) && ruleDetails.secui_rule_content.length === 0) {
    messageError = "The conditions cannot be empty.";
    errorRuleDetails = true;
  }
  if (ruleDetails.notes.length > 255) {
    messageError = "The length of the notes must be less than or equal to 255 characters.";
    errorRuleDetails = true;
  }
  if (ruleDetails.performance_analysis.length > 255) {
    messageError = "The length of the performance analysis must be less than or equal to 255 characters.";
    errorRuleDetails = true;
  }
  return {
    error: errorRuleDetails,
    message: messageError,
  };
};
const checkSMS = (ruleDetails) => {
  let mess = "";
  if (ruleDetails.notification_config.sms.length === 0) {
    mess = "The phone number field is required.";
  }
  return mess;
};

const checkEmail = (ruleDetails) => {
  let mess = "";
  if (ruleDetails.notification_config.email.length === 0) {
    mess = "The email field is required.";
  }
  return mess;
};
const checkJira = (ruleDetails) => {
  let mess = "";
  for (const [, value] of Object.entries(ruleDetails.notification_config.jira)) {
    if (value === "") {
      mess = "All jira fields are required.";
    }
  }
  return mess;
};
export const validateNotification = (ruleDetails) => {
  let messageError = "";
  let errorRuleDetails = false;

  const tmpResponseRule = ruleDetails.response_type;
  // eslint-disable-next-line array-callback-return

  const errorChecks = {
    [Number(NOTIFICATION_SMS)]: checkSMS,
    [Number(NOTIFICATION_EMAIL)]: checkEmail,
    [Number(NOTIFICATION_JIRA)]: checkJira,
  };
  tmpResponseRule.some((ele) => {
    if (errorChecks[ele]) {
      const result = errorChecks[ele](ruleDetails);
      if (result) {
        messageError = result;
        errorRuleDetails = true;
      }
    }
  });
  return {
    error: errorRuleDetails,
    message: messageError,
  };
};

export const validateLogSourceType = (fields, incidentRule) => {
  const fieldValues = fields.map((f) => f.value);
  const {
    type,
    reference_add_enable,
    reference_add_field,
    reference_remove_enable,
    reference_remove_field,
    field_change,
    field_fix,
    combination_same_fields,
    combination_diff_fields,
    secui_rule_content,
  } = incidentRule;
  let validation = {};
  if (Boolean(reference_add_enable) === true && !fieldValues.includes(reference_add_field)) {
    validation = { ...validation, reference_add_field: "Add to a reference set" };
  }
  if (Boolean(reference_remove_enable) === true && !fieldValues.includes(reference_remove_field)) {
    validation = { ...validation, reference_remove_field: "Remove from a reference set" };
  }

  if (type === RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME) {
    if (!fieldValues.includes(field_fix)) {
      validation = { ...validation, field_fix: "When" };
    }
    if (!fieldValues.includes(field_change)) {
      validation = { ...validation, field_change: "Change within on a" };
    }
  }

  if (type === RULE_TYPE_COMBINATION) {
    if ((combination_same_fields ?? []).some((s) => !fieldValues.includes(s))) {
      validation = { ...validation, combination_same_fields: "Same field" };
    }
    if ((combination_diff_fields ?? []).some((s) => !fieldValues.includes(s))) {
      validation = { ...validation, combination_diff_fields: "Diff field" };
    }
  }

  if ([RULE_TYPE_COMBINATION, RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WHITELIST, RULE_TYPE_WINDOW].includes(type)) {
    if ((secui_rule_content ?? []).map((m) => m.field).some((s) => !fieldValues.includes(s))) {
      validation = { ...validation, conditions: "Condition Select Field" };
    }
  }

  let isValid = false;
  if (Object.keys(validation).length > 0) {
    isValid = Object.values(validation).every((e) => !e);
  } else {
    isValid = true;
  }

  return [isValid, validation];
};

export const showErrorWhenChangingLogSourceType = () => {
  Swal.fire({
    text: "Changing the log source type can potentially cause errors.Please check the attributes and ensure they are functioning correctly!",
    title: "Change log source type",
    icon: "warning",
    showCancelButton: false,
    confirmButtonColor: "#3085d6",
    confirmButtonText: "I got it!",
    customClass: {
      confirmButton: "swal2-confirm",
    },
    allowOutsideClick: false,
  });
};
