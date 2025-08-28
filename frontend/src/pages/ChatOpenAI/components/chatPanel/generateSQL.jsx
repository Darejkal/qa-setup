import React from "react";
import "../styles.scss";

const GenerateSQL = ({ data, onClick }) => {
  return (
    <div className="follow-question" onClick={onClick}>
      <h6
        className="fw-semibold fs-14 text-dark mb-1 text-title-truncate"
        style={{ display: "flex", alignItems: "center", marginBottom: "0px !important" }}
      >
        Generate To SQL
      </h6>
      <i className="bi bi-caret-right" style={{ fontSize: 18, marginRight: 10 }}></i>
    </div>
  );
};

export default GenerateSQL;
