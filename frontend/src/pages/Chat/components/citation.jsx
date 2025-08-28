import React from "react";
import { Button, Col, Dropdown, Nav, OverlayTrigger, Row, Tab, Tooltip, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Photosmediadata } from "../function";

export default function Citation() {
  return (
    <PerfectScrollbar>
      <div className="mb-5">
        <div className="fw-semibold mb-4">
          Shared Files
          <span className="badge bg-primary-transparent rounded-circle ms-1">4</span>
          <span className="float-end fs-11">
            <Link to="#" className="link-primary text-underline">
              <u>View All</u>
            </Link>
          </span>
        </div>
        <ul className="shared-files list-unstyled">
          <li>
            <div className="d-flex align-items-center">
              <div className="me-2">
                <span className="shared-file-icon">
                  <i className="ti ti-file-text"></i>
                </span>
              </div>
              <div className="flex-fill">
                <p className="fs-12 fw-semibold mb-0">Project Details.pdf</p>
                <p className="mb-0 text-muted fs-11">24,Oct 2022 - 14:24PM</p>
              </div>
              <div className="fs-18">
                <Link aria-label="anchor" to="#">
                  <i className="ri-download-2-line text-muted"></i>
                </Link>
              </div>
            </div>
          </li>
          <li>
            <div className="d-flex align-items-center">
              <div className="me-2">
                <span className="shared-file-icon">
                  <i className="ri-image-line"></i>
                </span>
              </div>
              <div className="flex-fill">
                <p className="fs-12 fw-semibold mb-0">Img_02.Jpg</p>
                <p className="mb-0 text-muted fs-11">22,Oct 2022 - 10:19AM</p>
              </div>
              <div className="fs-18">
                <Link aria-label="anchor" to="#">
                  <i className="ri-download-2-line text-muted"></i>
                </Link>
              </div>
            </div>
          </li>
          <li>
            <div className="d-flex align-items-center">
              <div className="me-2">
                <span className="shared-file-icon">
                  <i className="ri-image-line"></i>
                </span>
              </div>
              <div className="flex-fill">
                <p className="fs-12 fw-semibold mb-0">Img_15.Jpg</p>
                <p className="mb-0 text-muted fs-11">22,Oct 2022 - 10:18AM</p>
              </div>
              <div className="fs-18">
                <Link aria-label="anchor" to="#">
                  <i className="ri-download-2-line text-muted"></i>
                </Link>
              </div>
            </div>
          </li>
          <li>
            <div className="d-flex align-items-center">
              <div className="me-2">
                <span className="shared-file-icon">
                  <i className="ri-video-line"></i>
                </span>
              </div>
              <div className="flex-fill">
                <p className="fs-12 fw-semibold mb-0">Video_15_02_2022.MP4</p>
                <p className="mb-0 text-muted fs-11">22,Oct 2022 - 10:18AM</p>
              </div>
              <div className="fs-18">
                <Link to="#">
                  <i className="ri-download-2-line text-muted"></i>
                </Link>
              </div>
            </div>
          </li>
        </ul>
      </div>
      <div className="mb-0">
        <div className="fw-semibold mb-4">
          Photos & Media
          <span className="badge bg-primary-transparent rounded-circle ms-1">22</span>
          <span className="float-end fs-11">
            <Link to="#" className="link-primary text-underline">
              <u>View All</u>
            </Link>
          </span>
        </div>
        <Row className="mx-0">
          {Photosmediadata.map((idx) => (
            <Col xl={4} lg={4} md={4} sm={4} key={Math.random()}>
              <Link aria-label="anchor" to={`${import.meta.env.BASE_URL}apps/gallery/`} className="chat-media">
                <img src={idx.src} alt="" />
              </Link>
            </Col>
          ))}
        </Row>
      </div>
    </PerfectScrollbar>
  );
}
