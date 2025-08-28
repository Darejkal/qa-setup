import React from "react";
import "../styles.scss";

const FollowQuestion = ({ question, onClick }) => {
  return (
    <div className="follow-question" onClick={onClick}>
      <h6
        className="fw-semibold fs-14 text-dark mb-1 text-title-truncate"
        style={{ display: "flex", alignItems: "center", marginBottom: "0px !important" }}
      >
        {question}
      </h6>
      <i className="bi bi-caret-right" style={{ fontSize: 18, marginRight: 10 }}></i>
    </div>
  );
};

export default FollowQuestion;
