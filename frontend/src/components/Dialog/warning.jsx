import React, { useEffect } from "react";
import Swal from "sweetalert2";
import "./confirmDelete.scss";

const Warning = ({
  open,
  onConfirm,
  title = "Warning",
  text = "This action cannot be undone. Proceed with deletion?",
  confirmButtonText = "I got it!",
  cancel,
  ...restProps
}) => {
  useEffect(() => {
    if (open) {
      Swal.fire({
        title,
        text,
        icon: "warning",
        showCancelButton: false,
        confirmButtonColor: "#3085d6",
        confirmButtonText,
        allowOutsideClick: false,
        customClass: {
          confirmButton: "swal2-confirm", // Đặt class từ file CSS
        },
        ...restProps,
      }).then((result) => {
        if (result.isConfirmed) {
          if (onConfirm) onConfirm();
        } else {
          cancel();
        }
      });
    }
  }, [open, title, text, confirmButtonText, restProps, onConfirm]);

  return null;
};

export default Warning;
