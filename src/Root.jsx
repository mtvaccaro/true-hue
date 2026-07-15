// Root.jsx — landing page vs. the game. "Play Now" flips the screen state;
// no reload, and the game itself is untouched.
import { useState } from "react";
import App from "./App.jsx";
import Landing from "./Landing.jsx";

export default function Root() {
  const [screen, setScreen] = useState("landing");
  if (screen === "game") return <App />;
  return <Landing onPlay={() => setScreen("game")} />;
}
