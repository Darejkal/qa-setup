import { Fragment } from "react";
import { Button, OverlayTrigger, Tooltip, Breadcrumb } from "react-bootstrap";
import PathBreadcrumb from "./pathBreadcrumb";
import { useNavigate } from "react-router-dom";

export default function Pageheader({ backLinkTitle = "Go Back", title, backLink, actionBeforeBackLink, customElements = null, active, headings, action, isAction  }) {
  const navigate = useNavigate();
  const goBack = () => {
    if (actionBeforeBackLink) {
      actionBeforeBackLink();
    }
    if (backLink) {
      navigate(backLink);
    }
  };
  return (
    <Fragment>
      <div className="d-flex align-items-center justify-content-between" style={{height: '50px'}}>
        <div className="d-md-flex d-block align-items-center my-4 page-header-breadcrumb gap-2">
          {backLink && (
            <OverlayTrigger placement="top" overlay={<Tooltip>{backLinkTitle}</Tooltip>}>
              <Button variant="secondary-transparent" className="btn btn-icon  rounded-pill btn-wave" size="sm" onClick={goBack}>
                <i className="ti ti-arrow-big-left"></i>
              </Button>
            </OverlayTrigger>
          )}
          <h1 className="page-title fw-semibold fs-18 mb-0">{title}</h1>
          {customElements}
        </div>
        {isAction > 0 && (
          <div className="d-flex align-items-center gap-2">
            {action.map((act, index) => (
              <Button key={index} className="btn btn-sm rounded-pill btn-wave" variant={act.variant || ''} size="sm" onClick={act.action}>
                {act.text}
              </Button>
            ))}
          </div>
        )}
        {active && (
          <Breadcrumb className="breadcrumb-example1 mt-1">
            {headings.map((heading, index) => (
              <Breadcrumb.Item
                key={index}
                active={index === headings.length - 1}
                href={heading.url}
                style={{ cursor: "pointer" }} 
              >
                {heading.url ? (
                  <a href={heading.url}>{heading.text}</a>
                ) : (
                  heading.text
                )}
              </Breadcrumb.Item>
            ))}
          </Breadcrumb>
        )}
      </div>
    </Fragment>
  );
}
