import { Fragment, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/common/sidebar/sidebar";
import HeaderV1 from "../components/common/header/headerv1";
import Footer from "../components/common/footer/footer";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { Provider } from "react-redux";
import store from "stores/store";
import Switcher from "../components/common/switcher/switcher";
import Loader from "../components/common/loader/loader";
import TabToTop from "../components/common/tabtotop/tabtotop";

function App() {
  const [MyclassName, setMyClass] = useState("");

  const Bodyclickk = () => {
    if (localStorage.getItem("ynexverticalstyles") == "icontext") {
      setMyClass("");
    }
  };

  const [isLoading, setIsLoading] = useState(false);

  // window.addEventListener("offline", () =>
  //   dispatch(
  //     Message.Error.Show(
  //       "Lost connection! Please check your network connection and try again."
  //     )
  //   )
  // );

  return (
    <Fragment>
      {isLoading && <Loader></Loader>}
      <Provider store={store}>
        <HelmetProvider>
          <Helmet
            htmlAttributes={{
              lang: "en",
              dir: "ltr",
              "data-menu-styles": "dark",
              "data-theme-mode": "light",
              "data-nav-layout": "vertical",
              "data-header-styles": "light",
              "data-vertical-style": "overlay",
              "data-loader": "disable",
              "data-icon-text": MyclassName,
            }}
          />
          <Switcher />
          <div className="page">
            {/* <Header /> */}
            {/* <NewHeader /> */}
            <HeaderV1 />

            <Sidebar />
            <div className="main-content app-content" onClick={Bodyclickk}>
              <div className="container-fluid">
                <Outlet />
              </div>
            </div>
            {/* <Footer /> */}
          </div>
          <TabToTop />
        </HelmetProvider>
      </Provider>
    </Fragment>
  );
}

export default App;
