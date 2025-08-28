import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { getData } from "helpers/responseServices";
import DynamicInput from "components/input/WithLabel/DynamicInput";
import { Message } from "components/Dialog/utils";
import CaseTypeService from "services/caseTypeServiceFolder/caseTypeServices";
import FieldValueService from "services/caseTypeServiceFolder/fieldValueServices";
import CaseDetail from "./components/caseDetail";
import CaseFields from "./components/caseFields";
import Status from "./status";
import Assigned from "./assigned";
import Priority from "./priority";
import DueDate from "./dueDate";
import Description from "./description";
import Client from "./client";
import CaseType from "./caseType";
import CaseName from "./name";
import ParentCase from "./parentCase";
import { ProgressBar, Tab, Nav } from "react-bootstrap";
import './styles.scss';

const caseInfo = ({ caseObject, setCaseObject, setUpdated }) => {
  const dispatch = useDispatch();
  const [caseFieldList, setCaseFieldList] = useState([]);
  const [idToUpdate, setIdToUpdate] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState(null);

  const changeValue = async (v, field) => {
    let value = [];
    value.push({ name: field.name, value: v, id: field.id });
    value = mergeArray(caseFieldList, value).filter((item) =>
      item.hasOwnProperty("value")
    );

    const dataUpdate = {
      caseId: caseObject?.caseId,
      caseTypeId: caseObject?.caseType?.id,
      value: value,
    };
    setIsLoading(true);
    try {
      const res = await (idToUpdate
        ? FieldValueService.update(Number(idToUpdate), dataUpdate)
        : FieldValueService.create(dataUpdate));
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        fetchFieldValueByCaseId();
        dispatch(Message.Success.Show("Update Successfully"));
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const mergeArray = (array1, array2) => {
    const result = [...array1];
    const valueMap = new Map(array2.map((item) => [item.id, item.value]));
    result.forEach((item) => {
      if (valueMap.has(item.id)) {
        item.value = valueMap.get(item.id);
      }
    });
    return result;
  };
  const fetchFieldValueByCaseId = async () => {
    setIsLoading(true);
    try {
      const res = await FieldValueService.getFieldValuesByCaseId(
        caseObject?.caseId
      );
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        const resultField = data.find((item) => item?.caseTypeId !== null);
        if (resultField) {
          let fields = resultField?.caseType?.fields;
          let values = resultField?.value;
          if (!Array.isArray(fields)) {
            fields = [fields];
          }
          if (!Array.isArray(values)) {
            values = [values];
          }
          const result = mergeArray(fields, values);
          setCaseFieldList(result);
          setIdToUpdate(resultField?.id);
        } else {
          await fetchCaseType();
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const fetchCaseType = async () => {
    if (!caseObject.caseType) {
      return;
    }
    const res = await CaseTypeService.fetchById(caseObject?.caseType?.id);
    const { isSuccess, data } = getData(res);
    if (isSuccess) {
      const result = data?.fields.map((item) => ({
        ...item,
        value: "",
        caseTypeId: caseObject?.caseType?.id,
      }));
      setCaseFieldList(result);
    }
  };
  useEffect(() => {
    fetchFieldValueByCaseId();
  }, [caseObject?.caseId]);

  return (
    <div
      className="widget-item"
    >
      <div className="widget-item_header">
        <h6 className="m-0 text-white">Selected Case Details</h6>
      </div>
      <div
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "hidden",
        }}
      >
        {/* case info */}
        <Tab.Container defaultActiveKey="general-info" style={{ padding: 0 }}>
          {isLoading && (
            <ProgressBar className="progress mb-3 mt-2 mx-1" animated now={100} />
          )}
          <Nav
            variant="pills"
            className="nav nav-tabs tab-style-2 nav-justified mb-3 d-sm-flex d-block"
            id="myTab1"
            role="tablist"
            defaultActiveKey="first"
            style={{ width: "450px" }}
          >
            <Nav.Item>
              <Nav.Link eventKey="general-info" id="order-tab" type="button">
                {/* <i className="ti ti-align-justified me-1 align-middle"></i> */}
                <i className="las la-info-circle me-1 align-middle"></i>
                General Information
              </Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="fields" id="confirmed-tab" type="button">
                <i className="las la-list-ul me-1 align-middle"></i>
                Fields
              </Nav.Link>
            </Nav.Item>
          </Nav>
          <Tab.Content className="tab-content scrollbar-custom" id="myTabContent">
            <Tab.Pane
              className="tab-pane fade text-muted"
              id="order-tab-pane"
              role="tabpanel"
              eventKey="general-info"
              aria-labelledby="home-tab"
              tabIndex={0}
              style={{ padding: 0 }}
            >
              <CaseDetail caseObject={caseObject} setCaseObject={setCaseObject} />
              {/* <CaseTable dataTable={listAllCasesV2} onEdit={handleEditCase} onDelete={handleDelete} /> */}
            </Tab.Pane>
            <Tab.Pane
              className="tab-pane fade show  text-muted"
              id="confirm-tab-pane"
              eventKey="fields"
              role="tabpanel"
              aria-labelledby="profile-tab"
              tabIndex={0}
              style={{ padding: 0 }}
            >
              <CaseFields caseObject={caseObject} setCaseObject={setCaseObject}/>
            </Tab.Pane>
          </Tab.Content>
        </Tab.Container>

        {/* <div className="custom-scrollbar-css vstack p-1 overflow-scroll">
          {isLoading && (
            <ProgressBar className="progress mb-3" animated now={100} />
          )}

          <Description caseObject={caseObject} setCaseObject={setCaseObject} />
          <CaseType caseObject={caseObject} setCaseObject={setCaseObject} />
          <ParentCase caseObject={caseObject} setCaseObject={setCaseObject} />
          <Status
            title="Status"
            caseObject={caseObject}
            setCaseObject={setCaseObject}
          />
          <Assigned caseObject={caseObject} setCaseObject={setCaseObject} />
          <Priority caseObject={caseObject} setCaseObject={setCaseObject} />
          <DueDate caseObject={caseObject} setCaseObject={setCaseObject} />
          <Client caseObject={caseObject} setCaseObject={setCaseObject} />
          {caseFieldList.length > 0 && (
            <div className="list-fields gap-2 " style={{ height: "auto" }}>
              <h6 className="fw-semibold d-flex align-items-center pt-2">
                <strong>Case Fields</strong>
              </h6>
              {caseFieldList.map((field, index) => (
                <DynamicInput
                  key={`case-field-${index}`}
                  id={field.id}
                  inputType={field.type}
                  value={field.value}
                  label={field.name}
                  placeholder={field.placeholder}
                  change={(v) => changeValue(v, field)}
                />
              ))}
            </div>
          )}
        </div> */}
      </div>
    </div>
  );
};

export default caseInfo;
