import React, { useEffect, useState } from "react";

import VerticalTab from "components/VerticalTab";
import { AND } from "helpers/string";
import { SINGLE_VALUE_OPERATOR, MULTIPLE_VALUE_OPERATOR, InputTab } from "./constants";
import MachineType from "./values/MachineType";
import ReferenceSet from "./values/ReferenceSet";
import SecuiIdentify from "./values/SecuiIdentify/index";
import ObjectCustomer from "./values/Customer";
import ObjectCustomerMachine from "./values/CustomerMachine";
import ObjectCustomerNetworkRange from "./values/CustomerNetworkRange";
import CountryCode from "./values/CountryCode";
import Direction from "./values/Direction";
import ObjectCustomerGroup from "./values/CustomerGroup/index";
import Field from "./values/Field";
import Regex from "./values/Regex";
import Asset from "./values/Asset";
import TimeObject from "./values/TimeObject";
import { RULE_TYPE_COMBINATION, RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS } from "pages/management/incidentRule/constant";
import Manual from "./values/Manual";
import { Button } from "react-bootstrap";

const InputObjectPoverContent = ({ item, setItem, data }) => {
  const [itemLocal, setItemLocal] = useState(item);
  const [localError, setLocalError] = useState("");

  const handleSave = () => {
    if (validateBeforeSave() === false) {
      return;
    }
    setItem(itemLocal);
  };

  const validateBeforeSave = () => {
    if (itemLocal.tab === "time") {
      if (itemLocal.time_object.type === "DATE_TIME" && Number.isNaN(itemLocal.time_object.value)) {
        setLocalError("Invalid value");
        return false;
      }
    }
    if (itemLocal.tab === "manual" && itemLocal.value === "Invalid Date") {
      setLocalError("Invalid value");
      return false;
    }
    return true;
  };

  const defaultValue = (item, tab) => {
    if (tab === "time") {
      return {
        type: "DAY_OF_MONTH",
        value: 1,
        unit: 0,
      };
    }
    if (SINGLE_VALUE_OPERATOR.includes(item.operator)) {
      return "";
    }
    if (MULTIPLE_VALUE_OPERATOR.includes(item.operator)) {
      return [];
    }
    return item.value;
  };

  const handleTabChange = (tab) => {
    const newVal = defaultValue(item, tab);
    const newItemLocal = {
      ...itemLocal,
      value: newVal,
      value_display: Array.isArray(newVal) ? [] : "",
      tab: tab,
    };
    if (tab !== InputTab.Time) {
      newItemLocal.time_object = {};
    } else {
      newItemLocal.time_object = {
        type: "DAY_OF_MONTH",
        value: 1,
        unit: 0,
      };
    }
    if (tab === InputTab.Asset) {
      newItemLocal.asset_field = "domain";
    }
    setItemLocal(newItemLocal);
  };

  useEffect(() => {
    setItemLocal(item);
  }, [item]);

  const getText = (a) => (a.index !== null && a.index !== undefined ? `${a.index}${a.label}` : `$${a.label}`);
  const SortMenu = (a, b) => getText(a).localeCompare(getText(b));
  return (
    <>
      <Button
        className="btn btn-primary rounded-pill"
        variant="primary"
        size="sm"
        onClick={handleSave}
        style={{ position: "absolute", top: "-45px", right: "50px" }}
      >
        Save
      </Button>
      <VerticalTab
        value={itemLocal.tab}
        onTabChange={(tab) => {
          handleTabChange(tab);
        }}
        maxHeight="70vh"
        items={[
          {
            index: 1,
            label: "Manual",
            value: InputTab.Manual,
            content: (
              <Manual styleForInputObject={true} item={itemLocal} setItem={setItemLocal} errorMessage={localError} setMessageError={setLocalError} />
            ),
          },
          {
            index: 2,
            label: "Customer",
            value: InputTab.Customer,
            content: <ObjectCustomer item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Customer Group",
            value: InputTab.CustomerGroup,
            content: <ObjectCustomerGroup item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Customer Machine",
            value: InputTab.CustomerMachine,
            content: <ObjectCustomerMachine item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Network Range",
            value: InputTab.NetworkRange,
            content: <ObjectCustomerNetworkRange item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Time",
            value: InputTab.Time,
            content: <TimeObject item={itemLocal} setItem={setItemLocal} errorMessage={localError} setMessageError={setLocalError} />,
          },
          {
            index: 2,
            label: "Log source type",
            value: InputTab.MachineType,
            content: <MachineType styleForInputObject={true} item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Asset",
            value: InputTab.Asset,
            content: <Asset item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Reference Set",
            value: InputTab.ReferenceSet,
            content: <ReferenceSet styleForInputObject={true} item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Identify",
            value: InputTab.SecuiIdentify,
            content: <SecuiIdentify styleForInputObject={true} item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Country Code",
            value: InputTab.CountryCode,
            content: <CountryCode styleForInputObject={true} item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Direction",
            value: InputTab.Direction,
            content: <Direction item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Field",
            value: InputTab.Field,
            isShow: [RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS].includes(data.type),
            content: <Field styleForInputObject={true} item={itemLocal} setItem={setItemLocal} />,
          },
          {
            index: 2,
            label: "Regex",
            value: InputTab.Regex,
            isShow: AND(item.type === "string", [RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_COMBINATION].includes(data.type)),
            content: <Regex item={itemLocal} setItem={setItemLocal} errorMessage={localError} setMessageError={setLocalError} />,
          },
        ].sort(SortMenu)}
      />
    </>
  );
};

export default InputObjectPoverContent;
