import React from "react";
import dayjs from "dayjs";

import "../styles.scss";

export default function Loading({ isShow ,statusText}) {
  const [secondDisplay, setSecondDisplay] = React.useState("s");
  const [timeInterval, setTimeInterval] = React.useState(0);

  React.useEffect(() => {
    if (isShow) {
      const startTime = dayjs();
      setSecondDisplay(0);
      const ti = setInterval(function () {
        const second = parseInt((dayjs() - startTime) / 100) / 10;
        setSecondDisplay(second.toString() + "s");
      }, 100);
      setTimeInterval(ti);
    } else {
      timeInterval && clearInterval(timeInterval);
    }
  }, [isShow]);
  if (isShow) {
    return (
      <li>
        <div className="col-xl-12">
          <div className="text-center my-4">
            <button type="button" disabled="" className="btn btn-primary-light btn status-display">
              <span className="spinner-border spinner-border-sm align-middle me-1" role="status" aria-hidden="true"></span>
              {statusText?statusText+" ":""}
              {secondDisplay}
            </button>
          </div>
        </div>
      </li>
    );
  }
  return null;
}
