import React, { useState, Suspense } from "react";
import "./App.scss";
import Header from "./components/header/header";
import Loader from "./components/loader/Loader";
import { hot } from "react-hot-loader/root";

const loadComponent = (scope?: any, module?: any) => {
  if (scope && module) {
    sessionStorage.setItem("scope", scope);
    sessionStorage.setItem("module", module);
  }
  if (sessionStorage.getItem("selectedModule")) {
    scope = sessionStorage.getItem("scope");
    module = sessionStorage.getItem("module");
  }
  return async (): Promise<any> => {
    // Initializes the share scope. This fills it with known provided modules from this build and all remotes
    // @ts-ignore
    await __webpack_init_sharing__("default");
    const container = window[scope]; // or get the container somewhere else
    // Initialize the container, it may provide shared modules
    // @ts-ignore
    await container.init(__webpack_share_scopes__.default);
    const factory = await (window as any)[scope].get(module);
    const Module = factory();
    return Module;
  };
};

const urlCache = new Set();
const useDynamicScript = (url: any) => {
  const [ready, setReady] = React.useState(false);
  const [errorLoading, setErrorLoading] = React.useState(false);
  const [showModuleLoader, setModuleLoader] = React.useState(false);

  console.log(errorLoading);
  console.log(showModuleLoader);

  if (errorLoading) {
    // setErrorLoading(false);
    // setModuleLoader(true);
    //  url = undefined;
  }
  React.useEffect(() => {
    if (!url && !sessionStorage.getItem("selectedModule")) {
      return;
    } else if (url && !sessionStorage.getItem("selectedModule")) {
      sessionStorage.setItem("selectedModule", url);
    } else if (!url && sessionStorage.getItem("selectedModule")) {
      url = sessionStorage.getItem("selectedModule");
    } else {
    }

    if (urlCache.has(url)) {
      setReady(true);
      setErrorLoading(false);
      setModuleLoader(false);
      return;
    }

    setReady(false);
    setErrorLoading(false);
    setModuleLoader(true);

    const element = document.createElement("script");

    element.src = url;
    element.type = "text/javascript";
    element.async = true;

    element.onload = () => {
      urlCache.add(url);
      setReady(true);
      setModuleLoader(true);
    };

    element.onerror = () => {
      setReady(false);
      setErrorLoading(true);
      setModuleLoader(false);
      sessionStorage.removeItem("scope");
      sessionStorage.removeItem("module");
      sessionStorage.removeItem("selectedModule");
    };

    document.head.appendChild(element);

    return () => {
      urlCache.delete(url);
      document.head.removeChild(element);
    };
  }, [url]);

  return {
    errorLoading,
    ready,
    showModuleLoader
  };
};

const componentCache = new Map();
export const useFederatedComponent = (
  remoteUrl: any,
  scope: any,
  module: any
) => {
  let key = `${remoteUrl}-${scope}-${module}`;
  const [Component, setComponent] = React.useState<any>(null);
  const { ready, errorLoading, showModuleLoader } = useDynamicScript(remoteUrl);

  console.log(errorLoading);
  console.log(showModuleLoader);

  React.useEffect(() => {
    if (Component) {
      setComponent(null);
    }
    // Only recalculate when key changes
  }, [key]);

  React.useEffect(() => {
    if (ready && !Component) {
      const Comp = () => loadComponent(scope, module);
      componentCache.set(key, Comp);
      setComponent(Comp);
    }
    // key includes all dependencies (scope/module)
  }, [Component, ready, key]);

  return { errorLoading, showModuleLoader, Component };
  
  
};


function App() {
  const [{ module, scope, url }, setSystem] = React.useState<any>({});
  const [count, setCount] = useState(0);
  const {
    Component: FederatedComponent,
    errorLoading,
    showModuleLoader
  } = useFederatedComponent(url, scope, module);

  const clearStorage = () => {
    sessionStorage.removeItem("scope");
    sessionStorage.removeItem("module");
    sessionStorage.removeItem("selectedModule");
    window.location.reload();
    window.location.href = window.location.origin;
  };

  React.useEffect(() => {
    window.addEventListener("reLoadDashboard", (event) => {
      clearStorage();
    });
    return () => {
      window.removeEventListener("reLoadDashboard", clearStorage);
    };
  }, []);

  const loadCMPModule = () => {
    setSystem({
      url: "http://localhost:5001/remoteEntry.js",
      scope: "CMP",
      module: "./CMPMicroFrontEndIndex"
    });
  };

  const loadCBCModule = () => {
    setSystem({
      url: "http://localhost:5002/remoteEntry.js",
      scope: "CBC",
      module: "./CBCMicroFrontEndIndex"
    });
  };

  return (
    <>
      <div>
        <div className="layout-topbar">
          <Header />
        </div>
        <div className="App">
          <div className="basic_information">
            <div>Welcome to CIS2.</div>
            <div>Please select your favorite module.</div>
          </div>
          <div className="module_section">
            <div className="options_selection">
              <div
                className="basic_design"
                onClick={() => {
                  setCount((currentFetch) => currentFetch + 1);
                  loadCMPModule();
                }}
              >
                <span className="module_styling">CMP</span>
                <span>(Complete Market Planning)</span>
              </div>
              <div
                className="basic_design"
                onClick={() => {
                  setCount((currentFetch) => currentFetch + 1);
                  loadCBCModule();
                }}
              >
                <span className="module_styling">CBC</span>
                <span>(Code Based Certification)</span>
              </div>
            </div>
            <div>
              <React.Suspense fallback={<Loader />}>
                {errorLoading && module ? (
                  <div className="module_error_message">
                    `"${module}" is currently not available. Please contact the
                    application administrator!`
                  </div>
                ) : (
                  FederatedComponent && <FederatedComponent value={10}/>
                )}
              </React.Suspense>
            </div>
          </div>
        </div>
      </div>
      {showModuleLoader && (
        <div className="loader">
          <Loader />
        </div>
      )}
    </>
  );
}

export default App;
