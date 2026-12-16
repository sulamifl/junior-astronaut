import { beforeEach, expect, test } from "bun:test";
import { useGame } from "../src/lib/game-store";

const game = () => useGame.getState();

const stormEvent = {
  id: "test-storm",
  kind: "FLR",
  startTime: "2026-11-17T15:39:00Z",
  classType: "M1.1",
  isReal: true,
  sourceUrl: "https://ccmc.gsfc.nasa.gov/DONKI/",
  source: "live-donki",
  intensity: 64,
  summary: "Test solar flare",
};

beforeEach(() => game().restart());

test("intro is shown on start and after restart, and BEGIN MISSION enters the game", () => {
  expect(game().showIntro).toBe(true);
  game().startMission();
  expect(game().showIntro).toBe(false);
  expect(game().phase).toBe("evening");
  game().restart();
  expect(game().showIntro).toBe(true);
  expect(game().battery).toBe(0);
  expect(game().placements).toEqual({});
});

test("storm alert X cannot dismiss the alert, and the storm modal reopens while undecided", () => {
  useGame.setState({
    discovery: "ready",
    phase: "storm-decision",
    modal: "storm",
    stormEvent,
    stormResolved: false,
    stormChoice: "none",
    stormCountdown: 30,
    stormShieldStrength: 0,
  });

  game().closeModal();
  expect(game().modal).toBe("storm");
  expect(game().phase).toBe("storm-decision");

  // Even if the modal state is cleared elsewhere, opening any modal during the
  // unresolved storm returns the player to the storm alert instead of hanging.
  useGame.setState({ modal: null });
  game().openModal("science");
  expect(game().modal).toBe("storm");

  for (let i = 0; i < 30; i++) game().tickStorm();
  expect(game().stormResolved).toBe(true);
  expect(game().phase).toBe("night");
  expect(game().stormChoice).toBe("ignore");
});
