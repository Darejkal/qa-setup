import * as React from 'react';
import ActionDialog from 'components/Dialog/actionDialog';

export default function ExpenseEntryDialog({ openDialog, onOk, onCancel, isLoading, type, title, caseId }) {

  const close = () => { 
    onCancel();
  };
  const onOkDialog = async () => {
    try {
      const response = 'await addCase(formatCase)';
      if (response) {
        onOk(response);
        close();
      }
    } catch (error) {
    } finally {
    }
  };
  return (
    <>
      <ActionDialog
        title={title}
        size="lg"
        type={type}
        open={openDialog}
        handleConfirm={onOkDialog}
        handleCancel={close}
        isLoading={isLoading}
      />
    </>
  )
}