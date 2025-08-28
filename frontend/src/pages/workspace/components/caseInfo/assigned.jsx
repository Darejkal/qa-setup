import * as React from 'react';
import SingleSelect from 'components/input/WithLabel/SingleSelect';
import { getListUserIsActivated } from "services/userService";
import { useDispatch } from 'react-redux';
import CaseService from 'services/caseServices';
import { Message } from 'components/Dialog/utils';
import { getData } from 'helpers/responseServices';
import { foundListUser } from 'configs/commonConfigs';
export default function Assigned({ caseObject, setCaseObject }) {
  const [listUser, setListUser] = React.useState([]);
  const [assignSelected, setAssignSelected] = React.useState({});
  const dispatch = useDispatch();
  React.useEffect(() => {
    const fetchUsers = async () => {
      const userList = await getListUserIsActivated();
      setListUser(userList);
    };
    fetchUsers();
  }, []);
  React.useEffect(() => {
    const result = foundListUser(listUser, caseObject?.assign?.userId)
    setAssignSelected(result);
    }, [caseObject]);
  const onChangeAssign = async(option) => {
    setAssignSelected(option);
    try {
      const dataUpdate = {
        caseId: caseObject?.caseId,
        assign: {
          userId: option?.id,
        },
        modifiedby: caseObject?.createdby ? caseObject?.createdby : caseObject?.modifiedby
      }
      const res = await CaseService.update(dataUpdate);
      // console.log(res);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        setCaseObject({ ...caseObject, assign: { userId: option.id } });
        dispatch(Message.Success.Edit('Assigned'))
      }
    } catch (error) { 
      dispatch(Message.Error.Edit(error?.response?.data?.message));
    }
  }
  return (
    <div className="d-flex flex-direction-row align-items-center">
      <SingleSelect
        title="Assign"
        listOptions={listUser}
        selected={assignSelected}
        width="250px"
        onSelect={onChangeAssign}
        isVerticalLayout
        isClearable={true}
      />
    </div>
  )
}