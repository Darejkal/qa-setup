import * as React from "react";
import SingleSelect from "components/input/WithLabel/SingleSelect";
import { useDispatch } from "react-redux";
import CaseService from "services/caseServices";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { NEW_PRIORITY } from "configs/commonConfigs";
import DatePickerCustom from "components/input/WithLabel/DatePicker";
import { Row, Col, Form } from "react-bootstrap";
import Select from "react-select";
import DatePicker from "react-datepicker";
import TextInput from "components/input/WithLabel/TextInput";

export default function CaseName({ caseObject, setCaseObject, setUpdated }) {
  const dispatch = useDispatch();

  const onNameChange = async (value) => {
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        caseName: value,
        assign: {
          userId: caseObject?.assign?.userId,
        },
        modifiedby: caseObject?.createdby
          ? caseObject?.createdby
          : caseObject?.modifiedby,
      };
      const res = await CaseService.update(dataUpdate);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        setCaseObject({ ...caseObject, caseName: value });
        setUpdated(Date.now());
        dispatch(Message.Success.Edit("Case Name"));
      }
    } catch (error) {
      debugger;
      dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  };
  return (
    <div className="d-flex flex-direction-row align-items-center">
      <div style={{ flex: 1 }} className="row mb-1 align-items-center">
        <Form.Label className="col-sm-3 col-form-label d-flex">
          Case Name
        </Form.Label>
        <Col className="col-sm-9">
          <TextInput value={caseObject.caseName} change={onNameChange} />
        </Col>
      </div>
    </div>
  );
}
