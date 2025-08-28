/* eslint-disable func-names */
import React from "react";
import Chart from "chart.js/auto";
import { guidGenerator } from "helpers/string";

const BarChart = ({ dataSet }) => {
  const uniqueId = guidGenerator();

  React.useEffect(() => {
    const barChart = document.getElementById(`barChart-${uniqueId}`);
    if (!barChart) return;
    const chartStatus = Chart.getChart(`barChart-${uniqueId}`);
    if (chartStatus) {
      chartStatus.destroy();
    }
    try {
      // eslint-disable-next-line no-new
      new Chart(barChart, {
        type: "bar",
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
    <div style={{ maxWidth: "100%", maxHeight: "100%", height: "500px" }}>
      <canvas id={`barChart-${uniqueId}`} />
    </div>
  );
};

export default BarChart;
