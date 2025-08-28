import React from "react";
import { Button } from "react-bootstrap";

const LicenseInfoComponent = () => {
  return (
    <ul className="list-unstyled profile-timeline">
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Product</b>
          </p>
          <p className="profile-activity-media mb-0">VETC</p>
        </div>
      </li>
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Customer</b>
          </p>
          <p className="profile-activity-media mb-0">Bitcare</p>
        </div>
      </li>
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Plan</b>
          </p>
          <p className="profile-activity-media mb-0">Standard</p>
        </div>
      </li>
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Perpetual</b>
          </p>
          <p className="profile-activity-media mb-0">False</p>
        </div>
      </li>
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Trial Months</b>
          </p>
          <p className="profile-activity-media mb-0">6</p>
        </div>
      </li>
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Modules</b>
          </p>
          <ul className="list-unstyled profile-timeline">
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p className="mb-2">
                  <b>File log</b>
                </p>
              </div>
            </li>
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p className="mb-2">
                  <b>Syslog</b>
                </p>
              </div>
            </li>
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p style={{ marginBottom: "none" }}>
                  <b>Windows Agent</b>
                </p>
              </div>
            </li>
          </ul>
        </div>
      </li>
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Volumes</b>
          </p>
          <ul className="list-unstyled profile-timeline">
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p className="mb-2">
                  <b>Max EPS</b>
                </p>
                <p className="profile-activity-media mb-0">1000</p>
              </div>
            </li>
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p className="mb-2">
                  <b>ClickHouse</b>
                </p>
                <p className="profile-activity-media mb-0">500</p>
              </div>
            </li>
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p className="mb-2">
                  <b>MinIO</b>
                </p>
                <p className="profile-activity-media mb-0">500</p>
              </div>
            </li>
          </ul>
        </div>
      </li>
      <li>
        <div style={{ paddingTop: "8px" }}>
          <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
            <i class="bx bxs-folder-minus"></i>
          </span>
          <p className="mb-2">
            <b>Rules</b>
          </p>
          <ul className="list-unstyled profile-timeline">
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p className="mb-2">
                  <b>Stateless </b>
                </p>
                <p className="profile-activity-media mb-0">20</p>
              </div>
            </li>
            <li>
              <div style={{ paddingTop: "8px" }}>
                <span className="avatar avatar-sm bg-primary-transparent avatar-rounded profile-timeline-avatar">
                  <i class="bx bxs-folder-minus"></i>
                </span>
                <p className="mb-2">
                  <b>Window</b>
                </p>
                <p className="profile-activity-media mb-0">10</p>
              </div>
            </li>
          </ul>
        </div>
      </li>
    </ul>
  );
};

export default LicenseInfoComponent;
