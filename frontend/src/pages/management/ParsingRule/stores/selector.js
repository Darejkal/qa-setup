import { createSelector } from "reselect";

export const isLoadingSelector = createSelector(
  (state) => state.parserEditor,
  (parserEditor) => parserEditor.isLoading
);

export const parserEditorSelector = createSelector(
  (state) => state.parserEditor,
  (parserEditor) => parserEditor
);

export const logSourceTypeSelector = createSelector(
  (state) => state.parserEditor,
  (parserEditor) => parserEditor.logSourceType
);

export const dialogSelector = createSelector(
  (state) => state.parserEditor,
  (parserEditor) => parserEditor
);

export const rawLogSelector = createSelector(
  (state) => state.parserEditor,
  (parserEditor) => parserEditor.rawLog
);

export const validateDataSelector = createSelector(
  (state) => state.parserEditor,
  (parserEditor) => parserEditor.validateData
);

export const selectNeedToValidateAgain = createSelector(
  [logSourceTypeSelector, rawLogSelector, validateDataSelector],
  (logSourceType, rawLog, validateData) => {
    if (!rawLog || rawLog !== validateData.rawLog) return true;
    if (JSON.stringify(logSourceType) !== JSON.stringify(validateData.logSourceType)) return true;
    return false;
  }
);

export const parsStatusSelector = createSelector(
  parserEditorSelector,
  selectNeedToValidateAgain,
  (parserEditor, needToValidateAgain) => parserEditor.parsStatus && !needToValidateAgain
);
