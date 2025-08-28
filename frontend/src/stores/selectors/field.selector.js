import { createSelector } from "reselect";

export const fieldsForParsingRuleSelector = createSelector(
  (state) => state.parserEditor,
  (state) => state.fieldReducer,
  (parserEditor, fieldReducer) => {
    const { logSourceType } = parserEditor;
    const { fields } = fieldReducer;
    const properties = logSourceType.properties ?? [];
    return fields.filter((i) => {
      return properties.findIndex((f) => f.field_name === i.label) === -1;
    });
  }
);

export const fieldsSelector = createSelector(
  (state) => state.fieldReducer,
  (fieldReducer) => fieldReducer.fields
);

export const fieldsLoadingStatusSelector = createSelector(
  (state) => state.fieldReducer,
  (fieldReducer) => fieldReducer.isLoading
);
