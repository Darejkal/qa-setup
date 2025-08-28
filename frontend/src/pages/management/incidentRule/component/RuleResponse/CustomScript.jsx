import * as React from "react";
import { Form } from "react-bootstrap";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import CustomScriptServices from "services/customScriptServices";
import { getData } from "helpers/responseServices";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";

export default function CustomScript({ data, update }) {
  const dispatch = useDispatch();
  const [script, setScript] = React.useState({ id: "", label: "" });
  const [listScript, setListScript] = React.useState([{ label: "none", id: "" }]);

  const fetchAllList = async () => {
    const params = {
      page: 1,
      size: 100000,
    };
    try {
      const response = await CustomScriptServices.fetchAll(params);
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        const formatData = data.map((item) => ({
          label: item.name,
          id: item.id,
        }));
        setListScript(formatData);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  React.useEffect(() => {
    fetchAllList();
  }, []);

  const change = (e) => {
    update({ ...data, custom_script_id: e.id });
  };

  React.useEffect(() => {
    const v = listScript.find((item) => item.id === data.custom_script_id);
    if (v) {
      setScript(v);
    } else setScript(listScript[0]);
  }, [data.custom_script_id, listScript]);

  return (
    <div style={{ marginLeft: "20px" }}>
      {listScript.length > 0 && script.id && (
        <div style={{ display: 'flex' }}>
          <Form.Label htmlFor="input-text" style={{ width: 200, paddingTop: 8 }}>Select Custom Script</Form.Label>
          <SelectionAutoComplete style={{ flex: 1 }} onChange={change} value={script} options={listScript} />
        </div>
      )}
    </div>
  );
}
