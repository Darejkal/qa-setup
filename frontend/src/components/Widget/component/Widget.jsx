import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import WidgetServices from "services/widgetServices";
import WidgetPreview from "./Preview";
import { formatQueryResult, getWidgetRefreshTimeValue } from "../helpers/formHelpers";
import { generateDataSet } from "../helpers/chartHelpers";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import "./style.scss";

const stopPropagation = (event) => {
  event.stopPropagation();
};

const Widget = ({ isEditing, widget, onEdit, onDelete }) => {
  const refInit = useRef(true);
  const [fetching, setFetching] = useState(false);
  const [queryResult, setQueryResult] = useState({ originalData: {}, formatedData: { fields: [], data: [] }, isError: false });

  const execute = useCallback(async (id) => {
    try {
      setFetching(true);
      const response = await WidgetServices.userQuery(id);
      const originalData = response.data?.data ?? {};
      if (response && response.status === 200 && response.data.code === 2000) {
        const [formatedData, error] = formatQueryResult(originalData);
        setQueryResult({ originalData, formatedData, ...error });
      } else {
        setQueryResult({ originalData, formatedData: { fields: [], data: [] }, isError: true });
      }
    } catch {
      //
    } finally {
      refInit.current = false;
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    execute(widget.id);
    const refreshTime = getWidgetRefreshTimeValue(widget);

    const interval = setInterval(() => {
      execute(widget.id);
    }, refreshTime);
    return () => {
      clearInterval(interval);
    };
  }, [execute, widget]);

  const isLoading = useMemo(() => {
    if (refInit.current && fetching) return true;
    return false;
  }, [fetching]);

  const previewDataSet = useMemo(() => {
    return generateDataSet(widget.chart_type, widget.legend_column, widget.value_column, queryResult.formatedData, queryResult.originalData);
  }, [widget.chart_type, widget.legend_column, widget.value_column, queryResult.formatedData, queryResult.originalData]);

  return (
    <div className="widget-item">
      <div className="widget-item_header">
        <h6 className="m-0 text-white">{widget.name ?? "Widget"}</h6>
        {isEditing && (
          <div className="widget-item_header_controls">
            {onEdit && (
              <OverlayTrigger placement="top" overlay={<Tooltip>Edit</Tooltip>}>
                <Button
                  variant="light-transparent"
                  className="btn btn-icon btn-wave text-white rounded-pill"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(widget);
                  }}
                >
                  <i className="ti ti-pencil"></i>
                </Button>
              </OverlayTrigger>
            )}
            {onDelete && (
              <Button
                variant="light-transparent"
                className="btn btn-icon btn-wave text-white rounded-pill"
                size="sm"
                onClick={() => {
                  onDelete(widget);
                }}
                onMouseDown={stopPropagation}
                onTouchStart={stopPropagation}
                title="Delete"
              >
                <i className="bi bi-trash" />
              </Button>
            )}
          </div>
        )}
      </div>
      <div
        className="d-flex pt-1"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "hidden",
        }}
      >
        {queryResult.isError ? (
          <div className="vstack p-1">
            <p className="fw-semibold mt-1 mb-1">Invalid Response</p>
            <p className="fw-semibold mt-1 mb-1">{queryResult.formatedData.errorData}</p>
          </div>
        ) : (
          <WidgetPreview type={widget.chart_type} dataSet={previewDataSet} isLoading={isLoading} />
        )}
      </div>
    </div>
  );
};

export default Widget;
