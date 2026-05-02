import { useState, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App, ErrorBoundary } from "./app.jsx";
import { CognitiveLab } from "./cognitive.jsx";
import { HomeScreen } from "./home.jsx";

function Root(){
  const [screen, setScreen] = useState("home");
  if (screen === "home") {
    return (
      <HomeScreen
        onEnterGame={() => setScreen("game")}
        onEnterCognitive={() => setScreen("cognitive")}
      />
    );
  }
  if (screen === "cognitive") {
    return <CognitiveLab onBackHome={() => setScreen("home")} />;
  }
  return <App onBackHome={() => setScreen("home")} />;
}

const rootEl = document.getElementById("root");
createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary>
      <Root />
    </ErrorBoundary>
  </StrictMode>
);
