/**
 * PlatformBridge
 * Clean lifecycle hooks for static HTML5 hosting and future platform SDK
 * integration (e.g., CrazyGames SDK v3 gameplayStart / gameplayStop / happytime).
 * Does not fake or stub external SDK calls.
 */
export class PlatformBridge {
  constructor() {
    this.gameplayActive = false;
  }

  init() {
    // Future SDK initialization hook.
  }

  onGameplayStart() {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
  }

  onGameplayStop() {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
  }

  onHappyTime() {
    // Triggered on major milestones (e.g., boss kill or new high score).
  }
}
