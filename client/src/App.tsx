import { Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import MenuPage from "./pages/MenuPage";
import ArenaPage from "./pages/ArenaPage";
import CricketPage from "./pages/CricketPage";
import { FootballPage } from "./football";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/arena" element={<ArenaPage />} />
      <Route path="/cricket" element={<CricketPage />} />
      {/* Temporarily comment out wildcard redirect so football route is reachable for testing */}
      {/* <Route path="*" element={<Navigate to="/" />} /> */}
      <Route path="/football" element={<FootballPage />} />
    </Routes>
  );
}

export default App;
