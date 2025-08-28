import React, { useState, useRef } from "react";
import { Card } from "react-bootstrap";
import ListNotesPopup from "./listNotesPopup";
import "../styles.scss";

const SourcesComponent = ({ sources }) => {
  const [showMore, setShowMore] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const popupRef = useRef(null);

  const handleShowMore = () => setShowMore(true);
  const handleClosePopup = () => setShowPopup(false);
  const handleClickOpenLink = (url) => {
    window.open(url, "_blank");
  };

  return (
    <div className="d-flex flex-column mt-2 mb-2 pb-2">
      <p className="fs-15 d-flex align-items-center text-muted" style={{ marginLeft: 10, marginBottom: 0 }}>
        <i className="ti ti-book" style={{ fontSize: 18, marginRight: 10 }}></i>
        <strong>Sources</strong>
      </p>
      <div className="d-flex flex-wrap">
        {sources.slice(0, showMore ? sources.length : 3).map((source, index) => (
          <Card key={index} style={{ width: "14rem" }} className="m-2 card-hover" onClick={() => handleClickOpenLink(source)}>
            <Card.Body className="p-3">
              <Card.Title className="card-title-truncate mb-0">
                <h6 className="fw-semibold fs-14 text-dark mb-1 text-title-truncate">
                  {source}
                </h6>
              </Card.Title>
            </Card.Body>
          </Card>
        ))}
        {sources.length > 3 && !showMore && (
          <Card style={{ width: "14rem" }} className="m-2 card-hover" onClick={() => setShowPopup(true)}>
            <Card.Body>
              <Card.Text className="text-decoration-underline fw-semibold fs-14 text-muted">
                View {sources.length - 3} more
              </Card.Text>
            </Card.Body>
          </Card>
        )}
        <div ref={popupRef} className="popup-container" style={{ zIndex: 10 }}>
          {showPopup && <ListNotesPopup isOpen={showPopup} sources={sources} onClose={handleClosePopup} />}
        </div>
      </div>
    </div>
  );
};

export default SourcesComponent;
