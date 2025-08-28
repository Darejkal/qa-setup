import React from "react";
import { Button } from "react-bootstrap";

const LicenseInfoComponent1 = ({ data }) => {
  const renderItems = (items) => {
    return items.map((item) => (
      <li key={item.key}>
        <div>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i className="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>{item.key}</b>
          </p>
          {typeof item.value === "object" ? (
            <ul className="list-unstyled profile-timeline">{renderItems(item.value)}</ul>
          ) : (
            <p className="profile-activity-media mb-0">{item.value}</p>
          )}
        </div>
      </li>
    ));
  };

  return <ul className="list-unstyled profile-timeline">{renderItems(data)}</ul>;
};

export default LicenseInfoComponent1;
