import * as React from "react";
import SingleSelect from "components/input/WithLabel/SingleSelect";
import { useDispatch } from "react-redux";
import CaseService from "services/caseServices";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { NEW_PRIORITY } from "configs/commonConfigs";

export default function Priority({ caseObject, setCaseObject }) {
  const [prioritySelected, setPrioritySelected] = React.useState({});
  const dispatch = useDispatch();

  React.useEffect(() => {
    const result = NEW_PRIORITY.find((item) => item.value === caseObject?.priority);
    setPrioritySelected(result);
  }, [caseObject]);

  const onChangePriority = async (option) => {
    setPrioritySelected(option);
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        priority: option.value,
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
        setCaseObject({ ...caseObject, priority: option.value });
        dispatch(Message.Success.Edit("Priority"));
      }
    } catch (error) {
      dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  };
  return (
    <div className="d-flex flex-direction-row align-items-center">
      <SingleSelect
        title="Priority"
        listOptions={NEW_PRIORITY}
        selected={prioritySelected}
        width="250px"
        onSelect={onChangePriority}
        isVerticalLayout
        isClearable={false}
      />
    </div>
  );
}
