import * as React from "react";
import emailServices from "services/emailServices";
import { getData } from "helpers/responseServices";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { Message } from "components/Dialog/utils";
import SingleSelect from "components/input/singleSelect";
import ButtonDefault from "components/Button/ButtonDefault";
import { checkHasRole } from "configs/userRole";
import { getMapData, getValue } from "./utils";

export default function Email(props) {
  const dispatch = useDispatch();
  const { roles } = props;
  const [emailSelected, setEmailSelected] = React.useState(0);
  const [emailMap, setEmailMap] = React.useState({});
  const MapToOption = (id) => ({ value: id, label: getValue(emailMap, id) });

  async function loadEmailAssignment() {
    try {
      const res = await emailServices.assignment.fetchAll();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        const emailServerId = data.selected_email_server_id;
        setEmailSelected(emailServerId);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  }

  const onSave = async () => {
    if (!emailSelected) return;
    const dataPushApi = {
      email_server_id: emailSelected,
    };
    try {
      const res = await emailServices.assignment.set(dataPushApi);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        loadEmailAssignment();
        dispatch(Message.Success.Show());
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const role = useSelector(roleSelector);
  const canWrite = () => checkHasRole(roles, role);

  React.useEffect(() => {
    async function FetchAll() {
      try {
        const res = await emailServices.email.fetchAll();
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          setEmailMap(getMapData(data, "id", "hostname"));
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    }
    FetchAll();
    loadEmailAssignment();
  }, []);

  return (
    <>
      <SingleSelect
        title="Email Server Assignment"
        selected={MapToOption(emailSelected)}
        listOptions={Object.keys(emailMap).map(MapToOption)}
        onSelect={(item) => setEmailSelected(item.value)}
        disabled={!canWrite()}
      />
      {canWrite() && (
        <div
          style={{ display: "flex", justifyContent: "end", paddingTop: "12px" }}
        >
          <ButtonDefault content="Save" action={onSave} />
        </div>
      )}
    </>
  );
}
