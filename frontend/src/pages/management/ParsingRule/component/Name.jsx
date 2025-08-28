import * as React from "react";
import _ from "lodash";
import InputEL from "components/input/Text";
import { useDispatch, useSelector } from "react-redux";
import DataTableCell from "components/textField/DataTableCell";
import { htmlDecode } from "../helper";
import { setLogSourceType } from "../stores/action";
import { parserEditorSelector } from "../stores/selector";
import ButtonIcon from "components/Button/ButtonIcon";
import { ActionType } from "components/Dialog/constant";

export default function NameLogSourceType() {
  const dispatch = useDispatch();
  const { logSourceType } = useSelector(parserEditorSelector);

  const [nameLocal, setNameLocal] = React.useState("");
  const [isEditName, setIsEditName] = React.useState(false);
  const [validateName, setValidateName] = React.useState(false);

  React.useEffect(() => {
    setNameLocal(logSourceType.name ?? "");
  }, [logSourceType]);

  const handleSave = () => {
    if (!nameLocal) {
      setValidateName(true);
      return;
    }
    setIsEditName(false);
    setValidateName(false);
    const clone = _.clone(logSourceType);
    clone.name = nameLocal;
    dispatch(setLogSourceType(clone));
  };

  const cancel = () => {
    setIsEditName(false);
    setNameLocal(logSourceType.name);
  };

  return (
    <>
      {isEditName ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ButtonIcon type={ActionType.Cancel} action={cancel} />
          <ButtonIcon type={ActionType.Save} action={handleSave} />
          <InputEL
            style={{ flex: 1 }}
            maxLength={128}
            value={htmlDecode(nameLocal)}
            change={(e) => setNameLocal(e.target.value)}
            error={validateName}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ButtonIcon
            type={ActionType.Edit}
            action={() => setIsEditName(true)}
          />
          <DataTableCell label={htmlDecode(nameLocal)} />
        </div>
      )}
    </>
  );
}
