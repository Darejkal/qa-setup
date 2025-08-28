/* eslint-disable func-names */
import React from "react";
import Chart from "chart.js/auto";
import { guidGenerator } from "helpers/string";

const TimeLineChart = ({ dataSet }) => {
  const uniqueId = guidGenerator();

  React.useEffect(() => {
    const lineChart = document.getElementById(`timelineChart-${uniqueId}`);
    if (!lineChart) return;
    const chartStatus = Chart.getChart(`timelineChart-${uniqueId}`);
    if (chartStatus) {
      chartStatus.destroy();
    }
    try {
      // eslint-disable-next-line no-new
      new Chart(lineChart, {
        type: "line",
        data: dataSet,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          aspectRatio: "1 | 3",
          plugins: {
            legend: {
              position: "bottom",
            },
          },
        },
      });
    } catch {
      //
    }
  }, [dataSet]);

  return (
    <div style={{ maxWidth: "100%", maxHeight: "100%" }}>
      <canvas id={`timelineChart-${uniqueId}`} />
    </div>
  );
};

export default TimeLineChart;
