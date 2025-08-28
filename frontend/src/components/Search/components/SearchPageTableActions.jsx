import React from "react";
import { Form } from "react-bootstrap";
import SelectFieldDisplay from "./SelectFieldDisplay";
import LabelButton from "components/Button/LabelButton";

const SearchPageTableActions = (props) => {
  const {
    params,
    handleCheckColdSearch,
    fields,
    handleSelectFieldDisplay,
    columSelect,
    columnsDefault,
    isExportLoading,
    isLoading,
    canWrite,
    handleOpenExportDialog,
  } = props;
  return (
    <>
      {params.cold_search && isLoading && (
        <div className="d-flex flex-row justify-content-center align-items-center mb-2 fs-13 fw-bold">
          <span>Cold Search may take a long time.</span>
        </div>
      )}
      <div className="d-flex flex-row bd-highlight mb-3 gap-2">
        <Form.Check
          className="form-check-md d-flex align-items-center"
          type="checkbox"
          checked={params.cold_search}
          onChange={handleCheckColdSearch}
          id="checkebox-md"
          label="Cold Search"
        />
        <SelectFieldDisplay
          fields={fields}
          apply={(data) => handleSelectFieldDisplay(data, params)}
          columnSelected={columSelect}
          columnsDefault={columnsDefault}
        />
        {canWrite() && (
          <LabelButton
            isLoading={isExportLoading}
            onClick={handleOpenExportDialog}
            text="Export"
            iconClass="bx bx-export"
          />
        )}
      </div>
    </>
  );
};

export default SearchPageTableActions;
