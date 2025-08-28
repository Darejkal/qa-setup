import React, { useMemo } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Pie } from "react-chartjs-2";
import { Box, Stack } from "@mui/material";
import { getRandomId } from "components/Widget/helpers/formHelpers";
import htmlLegendPlugin from "./HtmlLegendPlugin";

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChart = ({ dataSet, chartProps, previewRect, styles = {}, isFormPreview = false }) => {
  const pieWrapperId = useMemo(() => `pie-wrapper-${getRandomId()}`, []);
  const legendContainerID = useMemo(() => `legend-container-${getRandomId()}`, []);

  const wrapperStyle = useMemo(() => {
    return {
      flexDirection: isFormPreview || !previewRect || previewRect.width <= previewRect.height ? "column" : "row",
      height: "100%",
    };
  }, [isFormPreview, previewRect]);

  const chartWrapper = useMemo(() => {
    if (isFormPreview) {
      return {
        maxWidth: "350px",
        minHeight: "300px",
        marginBottom: "10px",
      };
    }
    return {
      flex: !previewRect || previewRect.width <= previewRect.height ? 7 : 3,
      maxWidth: "350px",
      height: "100%",
    };
  }, [isFormPreview, previewRect]);

  const legendWrapper = useMemo(
    () => ({
      flex: 3,
      overflow: "auto",
      maxWidth: "500px",
      height: "100%",
    }),
    []
  );

  return (
    <Box className="d-flex align-items-center justify-content-center" style={wrapperStyle} id={pieWrapperId}>
      <Stack className="d-flex" style={chartWrapper}>
        <Pie
          {...chartProps}
          style={{ maxWidth: "100%", maxHeight: "100%", ...styles }}
          data={dataSet}
          options={{
            plugins: {
              htmlLegend: {
                // ID of the container to put the legend in
                containerID: legendContainerID,
              },
              legend: {
                display: false,
              },
            },
          }}
          plugins={[htmlLegendPlugin]}
        />
      </Stack>
      <Stack id={legendContainerID} style={legendWrapper} />
    </Box>
  );
};

export default PieChart;
