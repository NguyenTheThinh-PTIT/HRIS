import React from "react";
import { Outlet } from "react-router-dom";
import "./app.css";
import "./styles/global.css";

export default function Root() {
  console.log("Root component rendered");
  return (
    <div className="app-root">
      <Outlet />
    </div>
  );
}
