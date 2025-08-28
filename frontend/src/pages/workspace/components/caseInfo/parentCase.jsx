import * as React from "react";
import SingleSelect from "components/input/WithLabel/SingleSelect";
import { useDispatch } from "react-redux";
import CaseService from "services/caseServices";
import { Message } from "components/Dialog/utils";
import { getData2Layer, getData } from "helpers/responseServices";
import { NEW_PRIORITY } from "configs/commonConfigs";
import CaseTypeService from "services/caseTypeServiceFolder/caseTypeServices";

export default function ParentCase({ caseObject, setCaseObject }) {
  const [parentCaseOptions, setParentCaseOptions] = React.useState([]);
  const [parentCaseSelected, setParentCaseSelected] = React.useState(null);
  const dispatch = useDispatch();

  React.useEffect(() => {
    if (caseObject) {
      fetchCase();
    }
  }, [caseObject]);

  const fetchCase = async () => {
    const res = await CaseService.fetchAll({ excludedCaseId: caseObject.caseId });
    const { isSuccess, data } = getData2Layer(res);
    if (isSuccess) {
      const options = data.map((item) => ({
        id: item.caseId,
        value: item.caseId,
        label: item.caseName,
      }));
      setParentCaseOptions(options);
      const result = options.find(
        (item) => item.value === caseObject?.parentCaseId
      );
      setParentCaseSelected(result);
    }
  };

  const onChangeParentCase = async (option) => {
    setParentCaseSelected(option);
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        parentCaseId: option.value,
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
          caseType: { id: option.value, parentCaseId: option.value },
        });
        dispatch(Message.Success.Edit("Parent Case"));
      }
    } catch (error) {
      dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  };
  return (
    <div className="d-flex flex-direction-row align-items-center">
      <SingleSelect
        title="Parent Case"
        listOptions={parentCaseOptions}
        selected={parentCaseSelected}
        width="250px"
        onSelect={onChangeParentCase}
        isVerticalLayout
        isClearable={false}
      />
    </div>
  );
}
