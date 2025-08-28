import React, { useState, useRef, useEffect } from "react";
import { Card, Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import ListNotesPopup from "./listNotesPopup";
import "../styles.scss";

const SourcesComponent = ({ sources }) => {
  const [showMore, setShowMore] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [sourcesDisplay, setSourcesDisplay] = useState(sources);

  const popupRef = useRef(null);
  const handleShowMore = () => {
    setShowMore(true);
  };
  const handleClosePopup = () => {
    setShowPopup(false);
  };
  const handleClickOpenLink = (value) => {
    if (value?.node?.metadata?.duong_dan) {
      window.open(value?.node?.metadata?.duong_dan, "_blank");
    } else {
      window.open(value?.node?.metadata?.cite_pdf, "_blank");
    }
  };

  useEffect(() => {
    if (sources) {
      setSourcesDisplay(sources);
    }
  }, [sources]);
  return (
    <div className="d-flex flex-column mt-2 mb-2 pb-2">
      <p className="fs-15 d-flex align-items-center text-muted" style={{ marginLeft: 10, marginBottom: 0 }}>
        <i className="ti ti-book" style={{ fontSize: 18, marginRight: 10 }}></i>
        <strong>Sources</strong>
      </p>
      <div className="d-flex flex-wrap">
        {sourcesDisplay &&
          sourcesDisplay.slice(0, showMore ? sources.length : 3).map((source, index) => (
            <Card key={index} style={{ width: "14rem" }} className="m-2 card-hover" onClick={() => handleClickOpenLink(source)}>
              <Card.Body className="p-3">
                <Card.Title className="card-title-truncate mb-0">
                  <h6 className="fw-semibold fs-14 text-dark mb-1 text-title-truncate">
                    {source?.node?.metadata?.filename
                      ? source?.node?.metadata?.filename + " (page " + source?.node?.metadata?.page + ")"
                      : source?.node?.metadata?.duong_dan}
                  </h6>
                </Card.Title>
                {/* <Card.Link className=" d-flex align-items-center">
                <i className="ti ti-world text-muted" style={{marginRight: 4}}></i>
                <span className="text-title-truncate-one-line">{source?.node?.metadata?.cite_pdf ? source?.node?.metadata?.cite_pdf : '#'}</span>
              </Card.Link> */}
                <div class="card-container">
                  <div class="card" style={{ marginBottom: "0px" }}>
                    {source?.node?.metadata?.duong_dan ? (
                      <a className="fw-semibold fs-14 text-dark mb-1 text-title-truncate" style={{ backgroundColor: "rgb(243, 246, 248)" }}>
                        {source?.node?.metadata?.duong_dan}
                      </a>
                    ) : (
                      <>
                        <img class="card-image" src={source?.node?.metadata?.cite_page ? source?.node?.metadata?.cite_page : ""} alt="" />
                        <a className="fw-semibold fs-14 text-dark mb-1 text-title-truncate" style={{ backgroundColor: "rgb(243, 246, 248)" }}>
                          {source?.node?.metadata?.filename} ({source?.node?.metadata?.page})
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        {sourcesDisplay && sourcesDisplay.length > 3 && !showMore && (
          <Card style={{ width: "14rem" }} className="m-2 card-hover" onClick={() => setShowPopup(true)}>
            <Card.Body>
              <Card.Title></Card.Title>
              <Card.Text className="text-decoration-underline  fw-semibold fs-14 text-muted">View {sourcesDisplay.length - 3} more</Card.Text>
            </Card.Body>
          </Card>
        )}
        <div ref={popupRef} className="popup-container" style={{ zIndex: 10 }}>
          {showPopup && <ListNotesPopup isOpen={showPopup} sources={sourcesDisplay} onClose={handleClosePopup} />}
        </div>
      </div>
    </div>
  );
};

export default SourcesComponent;
