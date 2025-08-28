import React from "react";

export const TextButton = React.forwardRef(function TextButton(props, ref) {
  const {
    onClick,
    children,
    title = "",
    htmlTitleAttribute = "",
    style = {
      width: "100%",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    ...otherProps
  } = props;

  const tooltipStyle = {
    position: "relative",
    display: "inline-block",
    cursor: "pointer",
  };

  const tooltipHoverStyle = {
    ...tooltipStyle,
    position: "absolute",
    top: "100%", // Position above the element
    left: "50%",
    transform: "translateX(-50%)",
    backgroundColor: "rgba(0, 0, 0, 0.60)",
    color: "#fff",
    padding: "5px 10px",
    borderRadius: "5px",
    whiteSpace: "pre-wrap",
    wordWrap: "break-word",
    width: "100%",
    boxShadow: "0px 0px 10px rgba(0, 0, 0, 0.1)",
    zIndex: 10,
    opacity: 1,
    transition: "opacity 0.3s",
    fontSize: "11px",
  };

  const tooltipAfterStyle = {
    opacity: 0,
    pointerEvents: "none",
  };

  return (
    <div
      {...otherProps}
      onClick={onClick}
      onKeyDown={(event) => event.preventDefault()}
      style={style}
      title={htmlTitleAttribute}
    >
      <div
        data-title={title}
        className={title !== "" ? "tooltip" : "textButton"}
        style={{
          fontSize: "13px",
          ...(title !== "" ? tooltipStyle : {}),
          ...(title !== "" ? tooltipAfterStyle : {}),
          ...props.styleText,
        }}
      >
        {children}
      </div>
      {title !== "" && <div style={tooltipHoverStyle}>{title}</div>}
    </div>
  );
});
