import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import { PATH_NAME } from "configs";
import ParserEditorService from "services/parserEditorService";
import { setLogSourceType, setParsStatus, setRawLog } from "./stores/action";
import { parserEditorSelector } from "./stores/selector";
import Dialog from "./component/dialog/Dialog";
import TabPropertiesConfiguration from "./component/TabPropertiesConfiguration/TabPropertiesConfiguration";
import Workspace from "./component/workspace/Workspace";
import LogActive from "./component/workspace/LogActive";
import Footer from "./component/Footer";
import MachineTypeSelect from "./component/MachineTypeSelect";
import CheckboxPreProcessing from "./component/CheckboxPreProcessing";
import NameLogSourceType from "./component/Name";
import PayloadEL from "./component/Payload";
import * as PARSER from "./constant";
import { mergeArrayByKey, addIsEnableKey, htmlDecode } from "./helper";
import Pageheader from "components/pageheader/pageheader";
import { Col, Row, Card } from "react-bootstrap";
import { getFieldsWithLogSourceTypes } from "stores/actions/fields.action";

function Edit() {
  const dispatch = useDispatch();
  const { logSourceType } = useSelector(parserEditorSelector);
  const searchParams = new URLSearchParams(location.search);
  const [id, setId] = React.useState(0);

  React.useEffect(() => {
    const idSearch = searchParams.get("id");
    let idNumber = 0;
    if (idSearch) {
      idNumber = parseInt(idSearch, 10);
    }
    if (id !== idNumber) {
      setId(idNumber);
      fetchData(idNumber);
    }
  }, []);

  const fetchData = async (idNumber) => {
    const res = await ParserEditorService.logSourceType.fetchById(idNumber);
    const { properties, payload_regex, is_preprocessor, logSourceType, machine_type_id, ...restData } = res.data.data;
    let newProperties = ParserEditorService.logSourceType.convert2Property(properties);
    const newPayload_regex = ParserEditorService.logSourceType.getPayloadRegex(res.data.data);

    if (is_preprocessor) {
      newProperties = mergeArrayByKey(PARSER.DEFAULT_PROPERTY, newProperties, "field_name");
      newProperties = addIsEnableKey(newProperties);
    }
    const newLogSourceType = htmlDecode(logSourceType);
    dispatch(
      setLogSourceType({
        ...restData,
        properties: newProperties,
        payload_regex: newPayload_regex,
        is_preprocessor,
        logSourceType: newLogSourceType,
        machine_type_id,
      })
    );
    dispatch(getFieldsWithLogSourceTypes([machine_type_id]));
  };

  const handleChangeMachineType = (v) => {
    dispatch(setLogSourceType({ ...logSourceType, machine_type_id: v }));
    dispatch(getFieldsWithLogSourceTypes([v]));
  };

  const saveLocalBeforeGoToList = () => {
    dispatch(setParsStatus(false));
    dispatch(setRawLog(""));
  };

  return (
    <React.Fragment>
      <Pageheader
        title="EDIT PARSING RULE"
        backLinkTitle="Go back to list"
        backLink={PATH_NAME.MANAGEMENT_PARSING_RULE}
        actionBeforeBackLink={saveLocalBeforeGoToList}
      />

      <Card className="custom-card">
        <Card.Body>
          <Row>
            <Col xl={4}>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <NameLogSourceType />
                <PayloadEL />
                {logSourceType.is_preprocessor === 1 ? <CheckboxPreProcessing /> : ""}
                <MachineTypeSelect change={handleChangeMachineType} value={logSourceType.machine_type_id} />
                <TabPropertiesConfiguration />
              </div>
            </Col>
            <Col xl={8}>
              <Workspace />
              <LogActive />
            </Col>
          </Row>
        </Card.Body>
      </Card>
      <div style={{ position: "fixed", top: 60, right: 0, margin: 20 }}>
        <Footer />
      </div>
      <Dialog />
    </React.Fragment>
  );
}

export default Edit;
