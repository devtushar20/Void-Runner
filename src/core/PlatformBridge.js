export class PlatformBridge {
  constructor() {
    this.gameplayActive = false;
    this.sdk = null;
    this.initialized = false;
  }

  init() {
    try {
      const sdk = window.CrazyGames?.SDK;
      if (sdk) {
        this.sdk = sdk;
        if (typeof sdk.init === 'function') {
          Promise.resolve(sdk.init())
            .then(() => {
              this.initialized = true;
              sdk.game?.loadingStop?.();
            })
            .catch(() => {});
        } else {
          this.initialized = true;
        }
      }
    } catch {
      this.sdk = null;
    }
  }

  onLoadingStart() {
    try {
      this.sdk?.game?.loadingStart?.();
    } catch {}
  }

  onLoadingStop() {
    try {
      this.sdk?.game?.loadingStop?.();
    } catch {}
  }

  onGameplayStart() {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    try {
      this.sdk?.game?.gameplayStart?.();
    } catch {}
  }

  onGameplayStop() {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    try {
      this.sdk?.game?.gameplayStop?.();
    } catch {}
  }

  onHappyTime() {
    try {
      this.sdk?.game?.happytime?.();
    } catch {}
  }

  requestRewardedAd(onReward, onAdMute, onAdUnmute) {
    try {
      const adApi = this.sdk?.ad;
      if (!adApi || typeof adApi.requestAd !== 'function') {
        return false;
      }
      adApi.requestAd('rewarded', {
        adStarted: () => onAdMute?.(),
        adFinished: () => {
          onAdUnmute?.();
          onReward?.();
        },
        adError: () => onAdUnmute?.(),
      });
      return true;
    } catch {
      onAdUnmute?.();
      return false;
    }
  }
}
