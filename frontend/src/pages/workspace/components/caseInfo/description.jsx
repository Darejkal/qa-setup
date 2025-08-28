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
import Textarea from "components/input/WithLabel/TextArea";

export default function Description({ caseObject, setCaseObject }) {
  const dispatch = useDispatch();

  const handleDescriptionChange = async (event) => {
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        description: event,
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
        setCaseObject({
          ...caseObject,
          description: event,
        });
        dispatch(Message.Success.Edit("Description"));
      }
    } catch (error) {
      console.log(error, 'Description error');
      dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  }

  return (
    // <div className="d-flex flex-direction-row align-items-center">
    //   <Textarea
    //     label='Description'
    //     value={caseObject?.description}
    //     change={(event) => handleDescriptionChange(event)}
    //     helperText={null}
    //   />
    // </div>
    <div className="d-flex flex-direction-row">
      <div style={{ flex: 1 }} className="row mb-1">
        <Form.Label className="col-sm-2 col-form-label d-flex" style={{width: '20%', maxWidth: '20%'}}>
          Description
        </Form.Label>
        <Col className="col-sm-10" style={{width: '80%', maxWidth: '93%', flexGrow: 1}}>
          <Textarea
            value={caseObject?.description}
            change={(event) => handleDescriptionChange(event)}
            helperText={null}
          />
        </Col>
      </div>
    </div>
  );
}
