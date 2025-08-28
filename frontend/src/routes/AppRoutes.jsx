import React, { Fragment, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
// configs
import { PATH_NAME } from "configs";

// layouts
import App from "pages/App";

// containers
import AuthGuard from "./guards/AuthGuard/AuthGuard.jsx";
import GuestGuard from "./guards/GuestGuard/GuestGuard.jsx";
import List from "./list.jsx";

import { combineText } from "helpers/string";
// route
import RoleRoute from "./RoleRoute.jsx";

// modules
const Error404View = lazy(() => import("pages/error/404"));
const Error403View = lazy(() => import("pages/error/403"));
// const LandingPage = lazy(() => import("pages/license/index.jsx"));

// Login
const Login = lazy(() => import("pages/Login/index.jsx"));
const ActivateAccount = lazy(() => import("pages/Login/activateAccount"));
const SignUp = lazy(() => import("pages/sign-up"));
const Authcallback = lazy(() => import("pages/Login/authcallback.jsx"));

const routesConfig = [
  {
    exact: true,
    path: PATH_NAME.ERROR_404,
    component: Error404View,
  },
  {
    exact: true,
    guard: GuestGuard,
    path: PATH_NAME.LOGIN,
    component: Login,
  },
  {
    exact: true,
    guard: GuestGuard,
    path: PATH_NAME.ACTIVE,
    component: ActivateAccount,
  },
  {
    exact: true,
    guard: GuestGuard,
    path: PATH_NAME.SIGN_UP,
    component: SignUp,
  },
  {
    exact: true,
    guard: GuestGuard,
    path: PATH_NAME.AUTH_CALLBACK,
    component: Authcallback,
  },
  {
    exact: true,
    path: PATH_NAME.ERROR_403,
    component: Error403View,
  },
  {
    path: "/",
    guard: AuthGuard,
    layout: App,
    routes: List,
  },
];

const renderRoutes = (routes) => {
  return (
    <>
      {routes ? (
        <>
          {/* <Routes> */}
          {routes.map((route, idx) => {
            const Guard = route.guard || Fragment;
            const Layout = route.layout || Fragment;
            const Component = route.component;
            const requireRoles = route.requireRoles ?? [];

            if (route.routes) {
              return (
                <Route
                  key={idx}
                  path={`/`}
                  element={
                    <Guard>
                      <Layout />
                    </Guard>
                  }
                >
                  {renderRoutes(route.routes)}
                </Route>
              );
            }

            return (
              <Route
                key={combineText("routes", idx)}
                path={route.path}
                index={Layout ? false : true}
                element={
                  <Guard>
                    <RoleRoute requireRoles={requireRoles}>
                      <Component />
                    </RoleRoute>
                  </Guard>
                }
              />
            );
          })}
          {/* </Routes> */}
          {/* </Suspense> */}
        </>
      ) : null}
    </>
  );
};

function AppRoutes() {
  return (
    <Routes>
      <>{renderRoutes(routesConfig)}</>
      <Route path="*" element={<Navigate to={PATH_NAME.ERROR_404} replace />} />
    </Routes>
  );
}

export default AppRoutes;
