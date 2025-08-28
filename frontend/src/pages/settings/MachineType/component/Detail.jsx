import * as React from "react";
import Pageheader from "components/pageheader/pageheader";
import { useLocation } from "react-router-dom";
import { PATH_NAME } from "configs";
import MachineTypeServices from "services/machineTypeServices";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import { useDispatch } from "react-redux";
import { MENU } from "configs/menuNavbar";
import SidProfile from "./SidProfile";
import MachineTypeSid from "./MachineTypeSid";

export default function Customer() {
  const title = MENU.Settings.MachineType;
  const location = useLocation();
  const dispatch = useDispatch();
  const searchParams = new URLSearchParams(location.search);
  const machineId = searchParams.get("id");
  const [sidMachineId, setSidMachineId] = React.useState({});
  const fetCustomerById = async () => {
    if (machineId) {
      try {
        const res = await MachineTypeServices.getMachineType(machineId);
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          setSidMachineId(data);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    }
  };

  React.useEffect(() => {
    fetCustomerById();
  }, [machineId]);

  return (
    <>
      <Pageheader title={title} backLink={PATH_NAME.MANAGEMENT_MACHINE_TYPE} />
      <SidProfile data={sidMachineId} />
      <MachineTypeSid />
    </>
  );
}
