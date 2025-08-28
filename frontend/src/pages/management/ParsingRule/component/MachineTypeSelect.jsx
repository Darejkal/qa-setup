import * as React from "react";
import { useDispatch } from "react-redux";
import MachineTypeServices from "services/machineTypeServices";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import WarningDialog from "components/Dialog/warning";

function MachineTypeSelect({ change, value, helperText, isShowWarning = true }) {
  const dispatch = useDispatch();

  const [isShowDialog, setIsShowDialog] = React.useState(false);
  const [listMachineType, setListMachineType] = React.useState([]);
  const [machineType, setMachineType] = React.useState({
    id: null,
    label: "Chose Log Source Type",
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await MachineTypeServices.fetchAll();
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          const formatMachineType = data
            ? data.map((item) => {
                return {
                  id: item.id,
                  label: item.name,
                  name: item.name,
                };
              })
            : [];
          setListMachineType(formatMachineType);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    };
    fetchData();
  }, []);

  React.useEffect(() => {
    if (value) {
      const findMachine = listMachineType.find((item) => item.id === value);
      setMachineType(findMachine);
    } else {
      setMachineType({ id: null, label: "Chose Log Source Type" });
    }
  }, [listMachineType, value]);

  return (
    <>
      <WarningDialog
        open={isShowDialog}
        cancel={() => setIsShowDialog(false)}
        onConfirm={() => {
          setIsShowDialog(false);
        }}
        text="Changing the log source type can potentially cause errors.Please check the attributes and ensure they are functioning correctly!"
        title="Change log source type"
      />
      <SelectionAutoComplete
        label="Log Source type"
        widthLabel={100}
        value={machineType}
        options={listMachineType}
        onChange={(event) => {
          setMachineType(event);
          change(event.id);
          isShowWarning && !isShowDialog && setIsShowDialog(true);
        }}
        helperText={helperText}
      />
    </>
  );
}

export default MachineTypeSelect;
