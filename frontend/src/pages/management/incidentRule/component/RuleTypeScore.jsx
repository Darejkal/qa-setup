import React, { useEffect, useState } from "react";
import { Box } from "@mui/material";
import InputNumber from "components/input/Number";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import CheckBoxEL from "components/input/CheckBox";
import { LIST_OPERATOR } from "../constant";

// type Iprop = {
//   data: any;
//   update: (val: any) => void;
// };

export default function RuleTypeScore(props) {
  const { data, update } = props;
  const [operatorSelected, setOperatorSelected] = useState(null);

  const changeEnableRule = (_checked) => {
    let v = 1;
    if (data.combination_enable) {
      v = 0;
    }
    update({ ...data, combination_enable: v });
  };

  const handleChangeNumber = (event) => {
    const { name, value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (filteredValue.includes("-")) {
      filteredValue.replace("-", "");
    }
    if (parseInt(filteredValue, 10) <= 0) {
      update({ ...data, [name]: 0 });
    } else {
      const tmp = parseInt(filteredValue, 10);
      update({ ...data, [name]: tmp });
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (filteredValue.includes("-")) {
      filteredValue.replace("-", "");
    }
    if (parseInt(filteredValue, 10) <= 0) {
      update({ ...data, [name]: 1 });
    } else {
      const tmp = parseInt(filteredValue, 10);
      update({ ...data, [name]: tmp });
    }
  };

  useEffect(() => {
    setOperatorSelected(LIST_OPERATOR.find((i) => i.id === data.combination_operator));
  }, [data.combination_operator]);

  return (
    <Box>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", marginTop: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Enable score condition
        </p>

        <CheckBoxEL checked={!!data.combination_enable} onChange={changeEnableRule} />
        <p className="fw-semibold mb-0" style={{ width: "50px" }}>
          Enable
        </p>
        <SelectionAutoComplete
          value={operatorSelected}
          onChange={(e) => update({ ...data, combination_operator: e.id })}
          options={LIST_OPERATOR}
          disabled={!data.combination_enable}
        />
        <InputNumber
          name="combination_score"
          widthLabel={200}
          change={handleChangeNumber}
          value={data.combination_score}
          disabled={!data.combination_enable}
          onBlur={(event) => handleBlur(event)}
        />
      </div>
    </Box>
  );
}
