import React, { useEffect } from "react";
import Swal from "sweetalert2";
import "./confirmDelete.scss";

const ConfirmDelete = ({
  open,
  onConfirm,
  title = "Confirm deletion",
  text = "This action cannot be undone. Proceed with deletion?",
  confirmButtonText = "Yes, delete it!",
  cancel,
  ...restProps
}) => {

  useEffect(() => {
    if (open) {
      Swal.fire({
        title,
        text,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#23b7e5",
        confirmButtonText,
        customClass: {
          cancelButton: 'swal2-cancel', // Đặt class từ file CSS
          confirmButton: 'swal2-confirm', // Đặt class từ file CSS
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

export default ConfirmDelete;
