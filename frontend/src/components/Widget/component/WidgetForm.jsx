import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";
import WidgetServices from "services/widgetServices";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import { useDispatch } from "react-redux";
import QueryResult from "./QueryResult";
import { generateDataSet } from "../helpers/chartHelpers";
import { formatQueryResult, getMultipleSelectedValue, getSelectedRefreshTermUnit, needToDisplayIdField } from "../helpers/formHelpers";
import WidgetPreview from "./Preview";
import { ChartSelectionState, ChartType, refreshTermUnits } from "../constants";
import InputEL from "components/input/Text";
import Textarea from "components/input/Textarea";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import InputNumber from "components/input/Number";
import { Alert, Button } from "react-bootstrap";
import clsx from "clsx";

const refreshTermUnitOptions = refreshTermUnits.filter((f) => f.value > 0);

const chartTypes = Object.keys(ChartType);
const WidgetForm = ({ validation, formData, onFormDataChanged, queryResult, setQueryResult }) => {
  const refInitQueryResult = useRef(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleFormDataChange = (field, value) => {
    onFormDataChanged(field, { ...formData, [field]: value });
  };
  const execute = useCallback(
    async (query) => {
      setIsLoading(true);
      try {
        const response = await WidgetServices.executeQuery(query);
        const originalData = response.data?.data ?? {};
        const { isSuccess, errorMessage } = getData(response);
        if (isSuccess) {
          const [formatedData, error] = formatQueryResult(originalData);
          setQueryResult({ originalData, formatedData, ...error });
          setIsLoading(false);
        } else {
          setQueryResult({ originalData, formatedData: { fields: [], data: [] }, isError: true });
          dispatch(Message.Error.Show(errorMessage));
        }
      } catch (error) {
        if (error.message === "timeout") {
          setQueryResult({
            originalData: {},
            formatedData: { fields: [], data: [] },
            isError: true,
            errorData: "The query is not optimized. You should revise it to get an optimal result.",
          });
        } else {
          dispatch(Message.Error.Show());
        }
      } finally {
        setIsLoading(false);
      }
    },
    [setQueryResult]
  );

  const selectionState = useMemo(() => {
    if (!formData.chart_type) return ChartSelectionState.default;
    return ChartSelectionState[formData.chart_type];
  }, [formData.chart_type]);

  const optionFilter = useCallback((isDisplayIdField, field, formData) => {
    if (field === "id") return false;
    if (!isDisplayIdField && field === "rowId") return false;
    if ((Array.isArray(formData.legend_column) ? formData.legend_column : [formData.legend_column]).includes(field)) return false;
    if ((Array.isArray(formData.value_column) ? formData.value_column : [formData.value_column]).includes(field)) return false;
    return true;
  }, []);

  const optionsFilter = useCallback((isDisplayIdField, field, formData) => {
    if (field === "id") return false;
    if (!isDisplayIdField && field === "rowId") return false;
    if ((Array.isArray(formData.legend_column) ? formData.legend_column : [formData.legend_column]).includes(field)) return false;
    return true;
  }, []);

  const options = useMemo(() => {
    const fields = queryResult.formatedData.fields ?? [];
    const data = queryResult.formatedData.data ?? [];
    const isDisplayIdField = needToDisplayIdField(fields, data);
    return fields
      .filter((f) => {
        return optionFilter(isDisplayIdField, f, formData);
      })
      .map((f) => (f === "rowId" ? "id" : f));
  }, [formData.legend_column, formData.value_column, queryResult.formatedData]);

  const multipleSelectOptions = useMemo(() => {
    const fields = queryResult.formatedData.fields ?? [];
    const data = queryResult.formatedData.data ?? [];
    const isDisplayIdField = needToDisplayIdField(fields, data);
    const options = fields
      .filter((f) => {
        return optionsFilter(isDisplayIdField, f, formData);
      })
      .map((field) => ({
        value: field === "rowId" ? "id" : field,
        label: field === "rowId" ? "id" : field,
      }));
    return options;
  }, [formData.legend_column, queryResult.formatedData]);

  const handleExecute = () => {
    execute(formData.query);
  };

  const handleChartTypeChange = (value) => {
    if (value && value !== formData.chart_type) {
      onFormDataChanged("chart_type", { ...formData, chart_type: value, legend_column: "", value_column: "" });
    }
  };

  useEffect(() => {
    if (formData.query && !refInitQueryResult.current) {
      execute(formData.query);
      refInitQueryResult.current = true;
    } else {
      refInitQueryResult.current = true;
    }
  }, [execute, formData.query]);

  const previewDataSet = useMemo(() => {
    return generateDataSet(formData.chart_type, formData.legend_column, formData.value_column, queryResult.formatedData, queryResult.originalData);
  }, [formData.chart_type, formData.legend_column, formData.value_column, queryResult.formatedData, queryResult.originalData]);

  const changeRefreshTermValue = (value) => {
    const regex = /\D/g;
    const filteredValue = String(value).replace(regex, "");
    if (filteredValue.includes("-")) {
      filteredValue.replace("-", "");
    }
    onFormDataChanged("refresh_term_value", { ...formData, refresh_term_value: parseInt(filteredValue, 10) });
  };

  return (
    <div className="vstack gap-2">
      <InputEL
        label="Name"
        change={(event) => {
          handleFormDataChange("name", event.target.value);
        }}
        value={formData.name}
        widthLabel={100}
        error={!!validation.name}
        helperText={validation.name}
      />
      <InputEL
        label="Description"
        change={(event) => {
          handleFormDataChange("description", event.target.value);
        }}
        value={formData.description}
        widthLabel={100}
      />

      <Textarea
        label="Query"
        change={(value) => {
          handleFormDataChange("query", value);
        }}
        maxLength={5000}
        widthLabel={100}
        value={formData.query}
        rows={4}
        error={!!validation.query}
        helperText={validation.query}
      />
      <p className="mb-0 text-primary">⁕ Will only return 1000 records at maximum.</p>

      <Button
        variant="primary-transparent"
        className={clsx("btn justify-content-center", isLoading && "btn-loader", "rounded-pill")}
        disabled={!formData.query}
        onClick={handleExecute}
      >
        <span className="me-2">Execute</span>
        {isLoading && (
          <span className="loading">
            <i className="ri-loader-5-line fs-16"></i>
          </span>
        )}
      </Button>
      {queryResult.isError && !isLoading ? (
        <Alert variant="danger" className="alert" role="alert">
          {queryResult.errorData || "Something went wrong."}
        </Alert>
      ) : (
        <QueryResult isLoading={isLoading} resultData={queryResult.formatedData} />
      )}
      <SelectionAutoComplete
        label="Chart Type"
        options={chartTypes}
        onChange={(option) => {
          handleChartTypeChange(option.value);
        }}
        widthLabel={100}
        value={formData.chart_type}
        helperText={validation.chart_type}
      />
      {selectionState.LegendSelection.visible && (
        <SelectionAutoComplete
          label="Legend"
          options={options}
          onChange={(option) => {
            handleFormDataChange("legend_column", option.value);
          }}
          widthLabel={100}
          value={formData.legend_column}
          helperText={validation.legend_column}
        />
      )}
      {selectionState.ValueSelection.visible && (
        <div>
          {selectionState.ValueSelection.multiple ? (
            <MultipleSelectionAutoComplete
              placeholder="Select fields"
              label="Value"
              options={multipleSelectOptions}
              onChange={(data) => {
                handleFormDataChange(
                  "value_column",
                  data.map((item) => item.value)
                );
              }}
              onDelete={(data) =>
                handleFormDataChange(
                  "value_column",
                  formData.value_column.filter((f) => f !== data.value)
                )
              }
              widthLabel={100}
              value={getMultipleSelectedValue(multipleSelectOptions, formData.value_column)}
              helperText={validation.value_column}
            />
          ) : (
            <SelectionAutoComplete
              label="Value"
              options={options}
              onChange={(option) => {
                handleFormDataChange("value_column", [option.value]);
              }}
              widthLabel={100}
              value={formData.value_column}
              helperText={validation.value_column}
            />
          )}
        </div>
      )}
      <div className="hstack gap-2 align-items-baseline">
        <div style={{ flex: 1 }}>
          <InputNumber
            label="Refresh term"
            widthLabel={100}
            placeholder="Refresh term"
            name="refresh_term_value"
            maxLength={4}
            min={1}
            value={formData.refresh_term_value}
            onChange={changeRefreshTermValue}
            onBlur={(event) => {}}
            helperText={validation.refresh_term_value}
          />
        </div>
        <div className="d-flex flex-column" style={{ flex: 1 }}>
          <label className="form-label" style={{ visibility: "hidden" }}>
            hidden
          </label>
          <SelectionAutoComplete
            value={getSelectedRefreshTermUnit(formData.refresh_term_unit)}
            onChange={(option) => {
              handleFormDataChange("refresh_term_unit", option.value);
            }}
            options={refreshTermUnitOptions}
            helperText={validation.refresh_term_unit}
          />
        </div>
      </div>
      <div className="vstack">
        <label className="form-label">Preview</label>
        {previewDataSet && <WidgetPreview type={formData.chart_type} dataSet={previewDataSet} isFormPreview={true} />}
      </div>
    </div>
  );
};

export default WidgetForm;
