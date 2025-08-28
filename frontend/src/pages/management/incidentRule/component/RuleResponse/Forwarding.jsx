import * as React from "react";
import { Form } from "react-bootstrap";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import forwardingDestinationServices from "services/forwardingDestinationServices";

export default function Forwarding({ data, update }) {
  const [forwardingSelect, setForwardingSelect] = React.useState({ id: "", label: "" });

  const fetchAllList = async () => {
    const response = await forwardingDestinationServices.fetchAll();
    if (response.data.code === 2000) {
      const reference = response.data.data.items.map((item) => ({
        label: item.name,
        id: item.id,
      }));
      setForwardingList(reference);
    }
  };
  React.useEffect(() => {
    fetchAllList();
  }, []);

  const [forwardingList, setForwardingList] = React.useState([]);
  const change = (e) => {
    update({ ...data, forward_conf_id: e.id });
  };
  React.useEffect(() => {
    if (forwardingList.length === 0) {
      return;
    }
    if (data.forward_conf_id) {
      const v = forwardingList.find((item) => item.id === data.forward_conf_id);
      if (v) {
        setForwardingSelect(v);
      }
    } else {
      update({ ...data, forward_conf_id: forwardingList[0].id });
    }
  }, [data.forward_conf_id, forwardingList]);

  return (
    <div style={{ marginLeft: "20px" }}>
      {forwardingList.length > 0 && forwardingSelect.id && (
        <div style={{ display: 'flex' }}>
          <Form.Label htmlFor="input-text" style={{ width: 200, paddingTop: 8 }}>Select Forwarding destination</Form.Label>
          <SelectionAutoComplete
            onChange={change}
            value={forwardingSelect}
            options={forwardingList}
            style={{ flex: 1 }}
          />
        </div>
      )}
    </div>
  );
}
