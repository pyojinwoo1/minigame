import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Zhonya from "./pages/Zhonya.jsx";
import Smite from "./pages/Smite.jsx";
import Membership from "./pages/Membership.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/zhonya" element={<Zhonya />} />
        <Route path="/smite" element={<Smite />} />
        <Route path="/membership" element={<Membership />} />
      </Routes>
    </Router>
  );
}

export default App;