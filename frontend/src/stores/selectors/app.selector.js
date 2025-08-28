import { createSelector } from "reselect";

export const isLoadingSelector = createSelector(
  (state) => state.app,
  (app) => app.isLoading
);

export const dialogSelector = createSelector(
  (state) => state.app,
  (app) => app
);

export const notificationsSelector = createSelector(
  (state) => state.app,
  (app) => app.notifications
);

export const pageNumberIncidentRule = createSelector(
  (state) => state.app,
  (app) => app.pageNumberIncidentRule
);
