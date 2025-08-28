import React from "react";
import _ from "lodash";
import ButtonIcon from "components/Button/ButtonIcon";
import CheckBox from "components/input/CheckBox";
import { ActionType } from "components/Dialog/constant";
import ActionColumn from "components/actionColumn/actionColumn";
import { useDispatch, useSelector } from "react-redux";
import { logSourceTypeSelector, parserEditorSelector } from "../../stores/selector";
import { setLogSourceType } from "../../stores/action";
import { isShowPropertyConfiguration } from "../../helper";

export default function PropertyItemFooter({
  property,
  isEdit,
  index,
  handleEdit,
  handleSave,
  handleCancel,
}) {
  const { properties, properties_delete } = useSelector(logSourceTypeSelector);
  const { logSourceType } = useSelector(parserEditorSelector);
  const dispatch = useDispatch();
  const handleDelete = () => {
    let propertiesDeleteNew = [...properties_delete];
    if (property.id) {
      propertiesDeleteNew = [...propertiesDeleteNew, property.id];
    }

    const propertiesNew = [...properties];
    propertiesNew.splice(index, 1);

    const logSourceTypeDelete = {
      ...logSourceType,
      properties: propertiesNew,
      properties_delete: propertiesDeleteNew,
    };
    dispatch(setLogSourceType(logSourceTypeDelete));
  };
  const [checked, setChecked] = React.useState(property.is_enable);

  const handleEnable = (event) => {
    setChecked(event.target.checked);
    const cloneLogSourceType = _.clone(logSourceType);
    cloneLogSourceType.properties[index].is_enable = event.target.checked;

    const { id } = cloneLogSourceType.properties[index];
    if (id !== undefined) {
      if (event.target.checked) {
        const i = logSourceType.properties_delete.indexOf(id);
        if (i !== -1) {
          cloneLogSourceType.properties_delete.splice(i, 1);
        }
      } else {
        logSourceType.properties_delete.push(id);
      }
    }

    dispatch(setLogSourceType(cloneLogSourceType));
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      {logSourceType.is_preprocessor ? (
        <CheckBox
          label="Enable"
          name="Property default"
          checked={checked}
          disabled={false}
          onChange={(event) => handleEnable(event)}
        />
      ) : (
        <ActionColumn
          type={ActionType.Delete}
          action={handleDelete}
          useAutoDialog
          confirmText="Delete Property?"
        />
      )}
      {isShowPropertyConfiguration(
        logSourceType,
        logSourceType.properties[index]
      ) && (
          <div>
            {!isEdit ? (
              <ButtonIcon type={ActionType.Edit} action={handleEdit} size='sm' />
            ) : (
              <div style={{ display: 'flex', gap: '12px' }}>
                <ButtonIcon type={ActionType.Save} action={handleSave} size='sm' />
                <ButtonIcon size='sm' type={ActionType.Cancel} action={handleCancel} />
              </div>
            )}
          </div>
        )}
    </div>
  );
}
