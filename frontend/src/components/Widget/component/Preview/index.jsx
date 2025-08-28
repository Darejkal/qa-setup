import React, { useRef, useCallback, useLayoutEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import PieChart from "./PieChart";
import TimeLineChart from "./TimeLineChart";
import BarChart from "./BarChart";
import TablePreview from "./Table";
import BigNumber from "./BigNumber";
import { ChartType } from "components/Widget/constants";
import "./style.scss";

const WidgetPreview = ({ type, dataSet, isFormPreview = false, isLoading = false }) => {
  const refPreview = useRef(null);
  const [previewRect, setPreviewRect] = useState();
  const validateDataset = useCallback((type, dataSet) => {
    if (type === ChartType.Table) return true;
    if (dataSet === null) return false;
    if (type === ChartType.BigNumber && (dataSet.value || dataSet.value === "0")) {
      return true;
    }
    if (dataSet.labels === null || !Array.isArray(dataSet.labels) || dataSet.labels.length === 0) return false;
    if (dataSet.datasets === null || !Array.isArray(dataSet.datasets) || dataSet.datasets.length === 0) return false;
    return true;
  }, []);

  const renderChart = () => {
    if (isLoading) return <Typography>Loading</Typography>;
    const isValid = validateDataset(type, dataSet);
    if (!isValid) return <Typography color="red">Invalid Data</Typography>;
    if (type === ChartType.Pie) {
      return <PieChart dataSet={dataSet} previewRect={previewRect} isFormPreview={isFormPreview} />;
    }
    if (type === ChartType.TimeLine) {
      return <TimeLineChart dataSet={dataSet} />;
    }
    if (type === ChartType.Bar) {
      return <BarChart dataSet={dataSet} />;
    }
    if (type === ChartType.Table) {
      return <TablePreview dataSet={dataSet} isFormPreview={isFormPreview} />;
    }
    if (type === ChartType.BigNumber) {
      return <BigNumber dataSet={dataSet} />;
    }
    return null;
  };

  useLayoutEffect(() => {
    let timeout = null;
    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        refPreview.current && setPreviewRect(refPreview.current.getBoundingClientRect());
      }, 200);
    });
    if (!isFormPreview && refPreview.current) {
      setPreviewRect(refPreview.current.getBoundingClientRect());
      resizeObserver.observe(refPreview.current);
    }
    return () => {
      resizeObserver.disconnect();
    };
  }, [isFormPreview]);

  return (
    <div className="widget-preview" ref={refPreview}>
      {renderChart()}
    </div>
  );
};

export default WidgetPreview;
