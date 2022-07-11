import React, { useState, Suspense } from "react";
import Header from "./components/header/header";
import "./App.scss";

function loadComponent(scope: any, module: any) {
  if (scope && module) {
    sessionStorage.setItem("scope", scope);
    sessionStorage.setItem("module", module);
  }
  if (sessionStorage.getItem("selectedModule")) {
    scope = sessionStorage.getItem("scope");
    module = sessionStorage.getItem("module");
  }
  return async () => {
    // Initializes the share scope. This fills it with known provided modules from this build and all remotes
    // @ts-ignore
    await __webpack_init_sharing__("default");
    const container = (window as any)[scope]; // or get the container somewhere else
    // Initialize the container, it may provide shared modules
    // @ts-ignore
    await container.init(__webpack_share_scopes__.default);
    const factory = await (window as any)[scope].get(module);
    const Module = factory();
    return Module;
  };
}

const useDynamicScript = (args: any) => {
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (!args.url && !sessionStorage.getItem("selectedModule")) {
      return;
    } else if (args.url && !sessionStorage.getItem("selectedModule")) {
      sessionStorage.setItem("selectedModule", args.url);
    } else if (!args.url && sessionStorage.getItem("selectedModule")) {
      args.url = sessionStorage.getItem("selectedModule");
    } else {
    }

    const element = document.createElement("script");

    element.src = args.url;
    element.type = "text/javascript";
    element.async = true;

    setReady(false);
    setFailed(false);

    element.onload = () => {
      setReady(true);
    };

    element.onerror = () => {
      setReady(false);
      setFailed(true);
      sessionStorage.removeItem("scope");
      sessionStorage.removeItem("module");
      sessionStorage.removeItem("selectedModule");
    };

    document.head.appendChild(element);

    return () => {
      document.head.removeChild(element);
    };
  }, [args.url]);

  return {
    ready,
    failed
  };
};

function System(props: any) {
  const { ready, failed } = useDynamicScript({
    url: props.system && props.system.url
  });

  if (!props.system) {
    return <h2>Not system specified</h2>;
  }

  if (!ready && !failed) {
    return (
      <div className="module_info_message">
        Loading {props.system.scope}...    Please wait module 
      </div>
    );
  }

  if (failed) {
    return (
      <div className="module_error_message">
        {props.system.scope} module is currently not available. Please contact
        the application administrator!
      </div>
    );
  }
  

  const Component = React.lazy(
    loadComponent(props.system.scope, props.system.module)
  );

  return (
    <React.Suspense fallback="Loading Module">
      <Component />
    </React.Suspense>
  );
}

const App = () => {
  const [system, setSystem] = React.useState<any>(undefined);

  const clearStorage = () => {
    sessionStorage.removeItem("scope");
    sessionStorage.removeItem("module");
    sessionStorage.removeItem("selectedModule");
    window.location.reload();
    window.location.href = window.location.origin;
  };

  window.addEventListener("reLoadDashboard", (event) => {
    clearStorage();
  });

  //@ts-ignore
  React.useEffect(() => {
    console.log("I ma here");
    

    loadCMPModule();
    // Only recalculate when key changes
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

  const [count, setCount] = useState(0);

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
              {count ? (
                // @ts-ignore
                <Suspense fallback={() => <></>}>
                  <div>
                    {" "}
                    <System system={system} />
                  </div>
                </Suspense>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default App;
