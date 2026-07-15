// Root.jsx — landing page vs. the game. "Play Now" flips the screen state;
// no reload, and the game itself is untouched.
//
// ?test in the URL opens the Test Lab instead: browse/filter the whole pool
// and play any selection in practice mode (no daily limit, nothing persisted).
import { useState } from "react";
import App from "./App.jsx";
import Landing from "./Landing.jsx";
import TestLab from "./TestLab.jsx";

const isTest = new URLSearchParams(window.location.search).has("test");

export default function Root() {
  const [screen, setScreen] = useState(isTest ? "lab" : "landing");
  const [pool, setPool] = useState(null);

  if (screen === "game") return <App />;
  if (screen === "lab")
    return (
      <TestLab
        onPlay={(logos) => {
          setPool(logos);
          setScreen("lab-game");
        }}
      />
    );
  if (screen === "lab-game")
    return <App key={pool.map((l) => l.id).join()} pool={pool} onExit={() => setScreen("lab")} />;
  return <Landing onPlay={() => setScreen("game")} />;
}
