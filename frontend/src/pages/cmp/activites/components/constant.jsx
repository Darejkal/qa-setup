export const timeEntryDefault = {
  activityType: "time",
  description: "",
  duration: "",
  nonBillable: false,
  rate: "",
  caseId: "",
  activityDate: new Date(),
  userId: "",
};

export const expenseEntryDefault = {
  activityType: "expense",
  description: "",
  quantity: "",
  nonBillable: false,
  rate: "",
  caseId: "",
  activityDate: new Date(),
  userId: "",
}

export const validateForm = (data, activityType) => {
  let isValid = true;
  const newErrors = {};
  if (!data.description) {
    newErrors.description = "Description is required";
    isValid = false;
  }
  if (activityType === 'time') {
    if (!data.duration) {
      newErrors.duration = "Duration is required";
      isValid = false;
    }
  } else {
    if (!data.quantity) {
      newErrors.quantity = "Quantity is required";
      isValid = false;
    }
  }
  if (!data.rate) {
    newErrors.rate = "Rate is required";
    isValid = false;
  }

  if (!data.activityDate) {
    newErrors.activityDate = "Date is required";
    isValid = false;
  }

  if (!data.userId) {
    newErrors.user = "User is required";
    isValid = false;
  }

  // setErrors(newErrors);
  return {
    isValid,
    newErrors
  };
};