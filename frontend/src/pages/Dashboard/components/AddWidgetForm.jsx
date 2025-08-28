import React, { useMemo, useState } from "react";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import LabelButton from "components/Button/LabelButton";

const AddWidgetForm = ({ widgets, layoutData = [], onAdd }) => {
  const [selected, setSelected] = useState();
  const [widgetOptionsRefresh, setWidgetOptionsRefresh] = useState(1);

  const widgetOptions = useMemo(() => {
    return widgets.filter((f) => layoutData.findIndex((l) => l.widgetId === f.id) === -1).map((widget) => ({ label: widget.name, id: widget.id }));
  }, [widgets, layoutData]);

  const handleAddWidget = () => {
    onAdd(selected);
    setSelected(undefined);
    setWidgetOptionsRefresh((prev) => prev + 1);
  };
  return (
    <div className="d-flex align-items-baseline justify-content-between">
      <div className="d-flex align-items-center gap-2">
        <p className="form-label">Widget</p>
        <div style={{ width: 250 }}>
          <SelectionAutoComplete key={widgetOptionsRefresh} onChange={setSelected} value={selected} options={widgetOptions} />
        </div>
        <LabelButton onClick={handleAddWidget} text="Add" iconClass="bx bx-plus-circle" />
      </div>
    </div>
  );
};

export default AddWidgetForm;
