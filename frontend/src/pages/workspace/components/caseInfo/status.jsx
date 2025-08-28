import * as React from 'react';
import SingleSelect from 'components/input/WithLabel/SingleSelect';
import CaseTypeService from 'services/caseTypeServiceFolder/caseTypeServices';
import { getData } from 'helpers/responseServices';
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import './style.scss'
import { getUser } from "services/localStorage";
import CaseService from "services/caseServices";

export default function Status({ title, caseObject, setCaseObject }) {

  const myAccount = JSON.parse(getUser());

  const dispatch = useDispatch();
  const [allStatus, setAllStatus] = React.useState([]);
  const [list4Select, setList4Select] = React.useState([]);
  const [alldirection, setAllDirection] = React.useState([]);
  const [statusLocal, setStatusLocal] = React.useState(null);

  const updateList4Select = (statuses, directions, resultDefaultStatus) => {
    const relevantDirections = directions.filter(itemInArray => itemInArray.sourceStatusId === resultDefaultStatus.id);
    const destinationStatusIds = relevantDirections.map(direction => direction.destinationStatusId);

    const foundStatuses = statuses.filter(status => destinationStatusIds.includes(status.id)).map((item) => ({
      ...item,
      value: item.id,
      label: item.name
    }));
    setList4Select(foundStatuses);
  }

  const updateStatus = async (status) => {
    const payload = {
      caseId: caseObject?.caseId,
      status: status?.id,
      modifiedby: myAccount.id,
    }
    try {
      const res = await CaseService.updateStatus(payload);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        dispatch(Message.Success.Show('Update status successfully'));
        setCaseObject({ ...caseObject, status: status });
      }
    } catch (error) {
      console.error('Error:', error);
      dispatch(Message.Error.Create(error.response.data.message));
    }
  };
  const onChangeStatus = (option) => {
    updateStatus(option);
    updateList4Select(allStatus, alldirection, option);
  }
  React.useEffect(() => {
    if (caseObject) {
      async function fetchCaseType() {
        if (!caseObject.caseType) {
          return;
        }
        const res = await CaseTypeService.fetchById(caseObject?.caseType?.id);
        const { isSuccess, data } = getData(res);
        if (isSuccess) {
          const resultDirection = data?.workflowDirectionStatuses;
          setAllStatus(data?.workflowStatuses);
          setAllDirection(data?.workflowDirectionStatuses);
          updateList4Select(data.workflowStatuses, resultDirection, caseObject?.status);
        }
      }
      fetchCaseType();
    }
  }, [caseObject])
  return (
    <SingleSelect
      title={title}
      isVerticalLayout={true}
      style={{ cursor: 'pointer' }}
      listOptions={list4Select}
      selected={caseObject?.status}
      onSelect={onChangeStatus}
    />
  );
};