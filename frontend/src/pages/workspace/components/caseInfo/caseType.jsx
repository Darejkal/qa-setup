import * as React from "react";
import SingleSelect from "components/input/WithLabel/SingleSelect";
import { useDispatch } from "react-redux";
import CaseService from "services/caseServices";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { NEW_PRIORITY } from "configs/commonConfigs";
import CaseTypeService from "services/caseTypeServiceFolder/caseTypeServices";

export default function CaseType({ caseObject, setCaseObject }) {
  const [caseTypeOptions, setCaseTypeOptions] = React.useState([]);
  const [caseTypeSelected, setCaseTypeSelected] = React.useState(null);
  const dispatch = useDispatch();

  React.useEffect(() => {
    if (caseObject) {
      fetchCaseType();
    }
  }, [caseObject]);

  const fetchCaseType = async () => {
    if (!caseObject.caseType) {
      return;
    }
    const res = await CaseTypeService.fetchAll();
    const { isSuccess, data } = getData(res);
    if (isSuccess) {
      const options = data.map((item) => ({
        id: item.id,
        value: item.id,
        label: item.name,
      }));
      setCaseTypeOptions(options);
      const result = options.find(
        (item) => item.value === caseObject?.caseType?.id
      );
      setCaseTypeSelected(result);
    }
  };

  const onChangeCaseType = async (option) => {
    setCaseTypeSelected(option);
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        caseTypeId: option.value,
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
          caseType: { id: option.value, name: option.label },
        });
        dispatch(Message.Success.Edit("Case Type"));
      }
    } catch (error) {
      dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  };
  return (
    <div className="d-flex flex-direction-row align-items-center">
      <SingleSelect
        title="Case Type"
        listOptions={caseTypeOptions}
        selected={caseTypeSelected}
        width="250px"
        onSelect={onChangeCaseType}
        isVerticalLayout
        isClearable={false}
      />
    </div>
  );
}
