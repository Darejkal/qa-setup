import * as React from "react";
import { Form } from "react-bootstrap";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import ReferenceSetService from "services/referenceSetServices";
import { useSelector } from "react-redux";
import { fieldsSelector } from "stores/selectors/field.selector";

export default function RemoveReferenceSet({ data, update }) {
  const fields = useSelector(fieldsSelector);
  const [referenceSelected, setReferenceSelected] = React.useState({ id: "", label: "" });

  const fetchAllList = async () => {
    const params = {
      page: 1,
      size: 100000,
    };
    const response = await ReferenceSetService.fetchAll(params);
    if (response.data.code === 2000) {
      const res = response.data.data.filter((item) => item.readonly === 0);
      const reference = res.map((item) => ({
        label: item.name,
        id: item.id,
      }));
      setReferenceList(reference);
    }
  };
  React.useEffect(() => {
    fetchAllList();
  }, []);

  const [referenceList, setReferenceList] = React.useState([{ label: "none", id: "" }]);
  const change = (e) => {
    update({ ...data, reference_remove_id: e.id });
  };

  const handFieldChange = (e) => {
    update({ ...data, reference_remove_field: e.label });
  };
  React.useEffect(() => {
    if (referenceList.length === 0) {
      return;
    }

    if (data.reference_remove_id) {
      if (data.reference_remove_id === referenceSelected.id) {
        return;
      }
      const v = referenceList.find((item) => item.id === data.reference_remove_id);
      if (v) {
        setReferenceSelected(v);
      }
    } else {
      setDefaultData(referenceList[0]);
    }
  }, [data.reference_remove_id, referenceList]);

  const setDefaultData = async (ref) => {
    if (fields.length > 0) {
      update({
        ...data,
        reference_remove_field: fields[0].value,
        reference_remove_id: ref.id,
      });
    }
  };

  return (
    <div style={{ marginLeft: "20px" }}>
      {referenceList.length > 0 && referenceSelected.id && (
        <div style={{ display: "flex", marginBottom: "8px" }}>
          <Form.Label htmlFor="input-text" style={{ width: 200, paddingTop: 8 }}>
            Select reference set
          </Form.Label>
          <SelectionAutoComplete style={{ flex: 1 }} onChange={change} value={referenceSelected} options={referenceList} />
        </div>
      )}
      <div style={{ display: "flex" }}>
        <Form.Label htmlFor="input-text" style={{ width: 200, paddingTop: 8 }}>
          Select Field
        </Form.Label>
        <SelectionAutoComplete style={{ flex: 1 }} options={fields} value={data.reference_remove_field} onChange={handFieldChange} />
      </div>
    </div>
  );
}
