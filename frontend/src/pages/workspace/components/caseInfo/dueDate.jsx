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
import { changePage } from "stores/actions/app.action";
import dayjs from "dayjs";

export default function dueDate({ caseObject, setCaseObject }) {
  const dispatch = useDispatch();
  const styleDisplay = { flex: 1 };
  const changeDueDate = async (option) => {
    const dueDate = dayjs(option).format("YYYY-MM-DD");
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        dueDate: option,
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
        setCaseObject({...caseObject, dueDate: option});
        dispatch(Message.Success.Edit("Due Date"));
      }
    } catch (error) {
      console.log(error, 'Due Date error');
      // dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  };
  return (
    <div className="d-flex flex-direction-row align-items-center">
      {/* <DatePickerCustom label="Due Date" value={caseObject?.dueDate} change={changeDueDate} /> */}
      <div style={{ flex: 1 }} className="row mb-1 align-items-center">
        <Form.Label className="col-sm-2 col-form-label d-flex" style={{width: '20%', maxWidth: '20%'}}>
          Due Date
        </Form.Label>
        <Col className="col-sm-9" style={{ maxWidth: '80%', flexGrow: 1 }}>
          <DatePickerCustom value={caseObject?.dueDate} change={changeDueDate} />
          {/* <DatePicker dateFormat="DD-MM-YYYY" selected={caseObject.dueDate} onChange={changeDueDate} /> */}
        </Col>
      </div>
    </div>
  );
}
