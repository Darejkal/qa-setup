import React from "react";
import ReactDOM from "react-dom/client";
import "./index.scss";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Loader from "./components/common/loader/loader.jsx";
import Auth from "./container/auth/Auth.jsx";
import { SnackbarProvider } from "notistack";
import LinearProgress from "components/LinearProgress/LinearProgress";
import AppRoutes from "routes/AppRoutes.jsx";
import initRequest from "services/initRequest";
import store from "stores/store";
import SnackBarBase from "components/SnackBar";
import UserBroadcastChannel from "./UserBroadcastChannel";

initRequest(store);

ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <BrowserRouter>
      <React.Suspense fallback={<Loader />}>
        <Auth>
          <SnackbarProvider
            hideIconVariant
            autoHideDuration={import.meta.env.REACT_APP_AUTO_HIDE_SNACKBAR || 3000}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "center",
            }}
            maxSnack={import.meta.env.REACT_APP_MAX_SNACKBAR || 3}
          >
            <LinearProgress />
            <AppRoutes />
            <SnackBarBase />
            <UserBroadcastChannel />
          </SnackbarProvider>
        </Auth>
      </React.Suspense>
    </BrowserRouter>
  </Provider>
);
