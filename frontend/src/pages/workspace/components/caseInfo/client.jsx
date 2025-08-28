import * as React from "react";
import SingleSelect from "components/input/WithLabel/SingleSelect";
import { useDispatch } from "react-redux";
import CaseService from "services/caseServices";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { NEW_PRIORITY } from "configs/commonConfigs";
import ContactService from "services/contactService";

export default function Priority({ caseObject, setCaseObject }) {
  const [listClient, setListClient] = React.useState([]);
  const [clientSelected, setClientSelected] = React.useState(null);
  const dispatch = useDispatch();

  React.useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const data = await ContactService.getContacts();
      const list = data.map((item) => ({
        value: item.id,
        label: item.label,
      }));
      const selected = list.find((item) => item.label === caseObject?.clientName);
      setClientSelected(selected);
      setListClient(list);
    } catch (error) {
      console.log(error);
    }
  };
  const onClientChange = async (option) => {
    setClientSelected(option);
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        client: option?.value || null,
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
        setCaseObject({ ...caseObject, client: option.value });
        dispatch(Message.Success.Edit("Client"));
      }
    } catch (error) {
      dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  };
  return (
    <div className="d-flex flex-direction-row align-items-center">
      <SingleSelect
        title="Client"
        listOptions={listClient}
        selected={clientSelected}
        onSelect={onClientChange}
        isVerticalLayout
        isClearable={false}
      />
    </div>
  );
}
