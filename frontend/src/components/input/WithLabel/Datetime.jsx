import * as React from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getTimezone } from "helpers/timezone";
import DatePicker from "react-datepicker";
import { Form, InputGroup, Col } from "react-bootstrap";
import clsx from "clsx";
import useOutsideClick from "./OutSideClick";
import CustomLabel from "./CustomLabel";
import "./Selection.scss";

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = getTimezone();

export default function DateTimeFieldCustom(props) {
  const {
    label,
    labelWidth = 200,
    handleChange,
    dateTimeValue,
    value,
    isDisabled,
    errDate,
    minDate,
    maxDate = new Date(),
    showTimeSelect = true,
    dateFormat = "yyyy-MM-dd hh:mm:ss",
    style,
    isVerticalLayout,
    hasShowTooltip = false,
    change,
    portalId,
    isShowTooltip,
  } = props;
  const [valueLocal, setValueLocal] = React.useState(value);
  const [isEdit, setIsEdit] = React.useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = React.useState(false);
  const dateProps = React.useMemo(() => {
    const styleDisplay = style ?? { flex: 1 };
    let tmpProps = {};
    if (minDate) {
      tmpProps = { ...tmpProps, minDate: minDate };
    }
    if (maxDate) {
      tmpProps = { ...tmpProps, maxDate: maxDate };
    }
    return tmpProps;
  }, [minDate, maxDate]);


  const inputRef = React.useRef(null);
  const divRef = React.useRef(null);
  const { isClickedOutside, setIsClickedOutside } = useOutsideClick(inputRef);
  // React.useEffect(() => {
  //     if (isClickedOutside && isEdit) {
  //       // Check if clicked element is not a button
  //       const clickedOnButton = inputRef.current.contains(document.elementFromPoint(window.event.clientX, window.event.clientY));
  //       if (!clickedOnButton) {
  //         handleCancel();
  //       }
  //       setIsClickedOutside(false);
  //     }
  //   }, [isClickedOutside, isEdit, handleCancel]);
  const handleSave = () => {
    setIsEdit(false);
    change && change(valueLocal);
  };
  const handleChangeAndFormat = async (date) => {
    console.log(date, 'aaaa');
    setValueLocal(date);
    if (change) {
      await change(date);
    }
  }
  const handleCancel = () => {
    setIsEdit(false);
    setValueLocal(value);
  };
  const click2Edit = () => {
    if (!isEdit) {
      setIsEdit(!isEdit);
    }
  };
  const formatValueLocal = (valueLocal) => {
    if (/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/.test(valueLocal)) {
      return dayjs.utc(valueLocal).local().format('YYYY-MM-DD HH:mm:ss');
    }

    const date = new Date(valueLocal);
    if (!isNaN(date)) {
      return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
    }
    return valueLocal;
  }

  React.useEffect(() => {
    if (!isCalendarOpen && isClickedOutside && isEdit) {
      // Check if clicked element is not a button
      const clickedOnButton = inputRef.current.contains(
        document.elementFromPoint(window.event.clientX, window.event.clientY)
      );
      if (!clickedOnButton) {
        handleCancel();
      }
      setIsClickedOutside(false);
    }
  }, [isClickedOutside, isEdit, handleCancel]);
  
  const divId = `div-datepicker-${Math.random().toString(36).substr(2, 9)}`;
  const isDiplayInAnyModal = () => {
    let parent = divRef.current;
    while (parent) {
      if (parent.classList.contains('modal')) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  }

  return (
    <div ref={divRef} onClick={click2Edit} className={isVerticalLayout ? "row mb-1 align-items-center" : ""} id={divId}>
      {label && (
        <CustomLabel label={label} isVerticalLayout={isVerticalLayout} labelWidth={labelWidth} isShowTooltip={isShowTooltip} />
        // <Form.Label
        //   className={isVerticalLayout ? "col-sm-2 col-form-label" : ""}
        //   style={{ wordWrap: isVerticalLayout ? "normal" : "", width: labelWidth + "px" }}
        // >
        //   {label}
        // </Form.Label>
      )}
      <Col className="hover-2-edit">
        {isEdit ? (
          <InputGroup ref={inputRef} style={{display: 'block'}}>
            <DatePicker
              onCalendarOpen={() => setIsCalendarOpen(true)}
              onCalendarClose={() => setIsCalendarOpen(false)}
              portalId={isDiplayInAnyModal() ? divId : 'root'}
              selected={valueLocal ? dayjs(valueLocal).toDate() : valueLocal}
              onChange={handleChangeAndFormat}
              timeInputLabel="Time:"
              dateFormat={dateFormat}
              placeholderText="Choose date with time"
              showTimeSelect={showTimeSelect}
              peekNextMonth
              showMonthDropdown
              showYearDropdown
              timeIntervals={10}
              disabled={isDisabled}
              dropdownMode="select"
              className={clsx(errDate && "red-border")}
              onBlur={handleCancel}
              {...dateProps}
            />
          </InputGroup>
        ) : (
          <InputGroup className="has-validation" style={{ zIndex: 0 }}>
            <Form.Control
              as={"input"}
              type={"text"}
              readOnly
              value={formatValueLocal(valueLocal)}
              title={hasShowTooltip ? value : ''}
            />
          </InputGroup>
        )}


      </Col>
    </div>
  );
}
