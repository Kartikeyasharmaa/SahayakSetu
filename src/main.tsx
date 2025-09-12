import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { GoogleOAuthProvider } from "@react-oauth/google";

const container = document.getElementById("root");

if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      {/* GoogleOAuthProvider me aapka actual Client ID */}
      <GoogleOAuthProvider clientId="990920032098-d24bvo202gq92sj7a8uj278a6g043dnb.apps.googleusercontent.com">
        <App />
      </GoogleOAuthProvider>
    </React.StrictMode>
  );
} else {
  console.error(
    "Root element not found. Did you forget to add <div id='root'></div> in index.html?"
  );
}
