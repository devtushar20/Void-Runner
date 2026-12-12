import { GAME_STATE, setWorldDimensions, SHIPS, WORLD_CONFIG } from './config/constants.js?v=20261210-r5';
import { AudioSystem } from './core/AudioSystem.js';
import { GameEngine } from './core/GameEngine.js';
import { InputManager } from './core/InputManager.js';
import { PlatformBridge } from './core/PlatformBridge.js';
import { StorageService } from './core/StorageService.js';
import { MetaProgression } from './systems/MetaProgression.js';
import { Renderer } from './systems/Renderer.js';
import { drawShipShowcase } from './systems/ShipArt.js';
import { drawTitleLogo, TitleHeroScene } from './systems/TitleArt.js';
import { UIManager } from './ui/UIManager.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const shell = document.getElementById('game-shell');

  const storage = new StorageService();
  const platform = new PlatformBridge();
  platform.init();

  const audio = new AudioSystem();
  const renderer = new Renderer(canvas);
  const ui = new UIManager();

  let engine = null;

  const input = new InputManager({
    joystickZone: document.getElementById('joystick-zone'),
    joystickBase: document.getElementById('joystick-base'),
    joystickKnob: document.getElementById('joystick-knob'),
    aimZone: document.getElementById('aim-zone'),
    aimBase: document.getElementById('aim-base'),
    aimKnob: document.getElementById('aim-knob'),
    fireButton: document.getElementById('btn-touch-fire'),
    boostButton: document.getElementById('btn-touch-boost'),
    skillButton: document.getElementById('btn-touch-skill'),
    canvas,
    onPausePress: () => engine?.togglePause(),
    onUpgradeHotkey: (index) => engine?.selectUpgrade(index),
  });

  engine = new GameEngine({
    renderer,
    input,
    audio,
    storage,
    ui,
    platform,
  });

  // Initial UI state & persisted records
  const initialData = storage.load();
  ui.updateRecords(initialData);
  ui.syncSettingsInputs(initialData.settings);
  ui.syncState(GAME_STATE.TITLE, initialData.settings.touchMode);

  // Render pixel-art VOID RUNNER logo on Title Screen
  const titleLogoCanvas = document.getElementById('title-logo-canvas');
  drawTitleLogo(titleLogoCanvas);

  const titleHeroCanvas = document.getElementById('title-ship-canvas');
  const titleHeroScene = titleHeroCanvas ? new TitleHeroScene(titleHeroCanvas) : null;

  const shipIds = ['SHARKFIN', 'NOVAWING', 'IRONCOMET', 'SPECTRE_X', 'SOLARIS_PRIME'];
  let selectedShipIndex = Math.max(0, shipIds.indexOf(initialData.selectedShip));
  let selectedDifficulty = initialData.difficulty || 'MEDIUM';

  const shipShowcaseParticles = Array.from({ length: 18 }, (_, i) => ({
    x: ((i * 37) % 100) / 100,
    y: ((i * 53) % 100) / 100,
    speed: 0.22 + (i % 4) * 0.12,
    size: i % 3 === 0 ? 2 : 1,
    color: i % 4 === 0 ? '#00d8ff' : i % 3 === 0 ? '#ffe14a' : '#ffffff',
  }));

  function renderStatPips(element, value) {
    element.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const pip = document.createElement('span');
      pip.className = i < value ? 'active' : '';
      element.appendChild(pip);
    }
  }

  function renderShipIndicatorPips() {
    const pipsWrap = document.getElementById('ship-indicator-pips');
    if (!pipsWrap) return;
    pipsWrap.innerHTML = '';
    shipIds.forEach((id, idx) => {
      const pip = document.createElement('span');
      pip.className = idx === selectedShipIndex ? 'active' : '';
      pip.title = SHIPS[id].name;
      pipsWrap.appendChild(pip);
    });
  }

  function startArcadeAnimations() {
    const starConfigs = [
      { id: 'title-stars', screenId: 'screen-title' },
      { id: 'lobby-stars', screenId: 'screen-menu' },
    ].map(({ id, screenId }) => {
      const el = document.getElementById(id);
      return {
        canvas: el,
        ctx: el ? el.getContext('2d') : null,
        screen: document.getElementById(screenId),
        stars: Array.from({ length: 96 }, (_, idx) => ({
          x: Math.random(),
          y: Math.random(),
          s: idx % 9 === 0 ? 3 : idx % 3 === 0 ? 2 : 1,
          tw: Math.random() * Math.PI * 2,
          sp: 0.05 + Math.random() * 0.14,
          color: idx % 7 === 0 ? '#00d8ff' : idx % 11 === 0 ? '#ffe14a' : idx % 13 === 0 ? '#ff922e' : '#ffffff',
        })),
      };
    });

    const previewCanvas = document.getElementById('ship-preview-canvas');
    const previewCtx = previewCanvas ? previewCanvas.getContext('2d') : null;

    let raf = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      for (const layer of starConfigs) {
        if (!layer.canvas || !layer.ctx || !layer.screen) continue;
        const visible = !layer.screen.classList.contains('hidden');
        const w = layer.canvas.clientWidth;
        const h = layer.canvas.clientHeight;
        if (visible && w && h) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (layer.canvas.width !== Math.floor(w * dpr) || layer.canvas.height !== Math.floor(h * dpr)) {
            layer.canvas.width = Math.floor(w * dpr);
            layer.canvas.height = Math.floor(h * dpr);
            layer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            layer.ctx.imageSmoothingEnabled = false;
          }
          layer.ctx.fillStyle = '#000000';
          layer.ctx.fillRect(0, 0, w, h);
          for (const star of layer.stars) {
            star.tw += star.sp * 60 * dt;
            star.y += 0.03 * dt * star.s;
            if (star.y > 1) star.y = 0;
            const blinkState = Math.sin(star.tw);
            if (blinkState > -0.25) {
              layer.ctx.fillStyle = blinkState > 0.25 ? star.color : '#526075';
              layer.ctx.fillRect(Math.floor(star.x * w), Math.floor(star.y * h), star.s, star.s);
            }
          }
        }
      }

      const titleScreen = document.getElementById('screen-title');
      if (titleHeroScene && titleScreen && !titleScreen.classList.contains('hidden')) {
        titleHeroScene.update(dt);
      }

      const menuScreen = document.getElementById('screen-menu');
      if (previewCanvas && previewCtx && menuScreen && !menuScreen.classList.contains('hidden')) {
        for (const p of shipShowcaseParticles) {
          p.y += p.speed * dt;
          if (p.y > 1) p.y = 0;
        }
        drawShipShowcase(
          previewCtx,
          shipIds[selectedShipIndex],
          previewCanvas.width,
          previewCanvas.height,
          elapsed,
          shipShowcaseParticles
        );
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }
  const stopArcadeAnimations = startArcadeAnimations();

  function syncLobbySelection() {
    const ship = SHIPS[shipIds[selectedShipIndex]];
    const saved = storage.load();
    const unlockedShips = saved.unlockedShips || ['SHARKFIN', 'NOVAWING', 'IRONCOMET'];
    const isUnlocked = unlockedShips.includes(ship.id);
    document.getElementById('ship-name').textContent = ship.name;
    document.getElementById('ship-subtitle').textContent = ship.subtitle;
    const cCost = ship.unlockCost?.coins || 0;
    const sCost = ship.unlockCost?.salvage || 0;
    document.getElementById('ship-ability').textContent = isUnlocked
      ? ship.ability
      : `LOCKED (${cCost}C${sCost ? ` / ${sCost}S` : ''} IN HANGAR)`;
    const indexBadge = document.getElementById('ship-index-badge');
    if (indexBadge) {
      indexBadge.textContent = isUnlocked
        ? `SHIP ${selectedShipIndex + 1}/${shipIds.length} • SELECTED`
        : `SHIP ${selectedShipIndex + 1}/${shipIds.length} • LOCKED`;
    }
    const previewWrap = document.getElementById('ship-preview');
    if (previewWrap) {
      previewWrap.className = `ship-preview ship-${ship.id.toLowerCase()}`;
    }
    renderShipIndicatorPips();
    renderStatPips(document.getElementById('ship-bullets'), ship.bullets);
    renderStatPips(document.getElementById('ship-speed'), ship.speed);
    renderStatPips(document.getElementById('ship-shield'), ship.shield);

    const previewCanvas = document.getElementById('ship-preview-canvas');
    if (previewCanvas) {
      drawShipShowcase(
        previewCanvas.getContext('2d'),
        ship.id,
        previewCanvas.width,
        previewCanvas.height,
        0,
        shipShowcaseParticles
      );
    }

    document.querySelectorAll('.difficulty-button').forEach((button) => {
      button.classList.toggle('active', button.dataset.difficulty === selectedDifficulty);
    });
  }

  function persistLobby() {
    const chosenId = shipIds[selectedShipIndex];
    const saved = storage.load();
    const unlockedShips = saved.unlockedShips || ['SHARKFIN', 'NOVAWING', 'IRONCOMET'];
    storage.updateLobbySelection({
      selectedShip: unlockedShips.includes(chosenId) ? chosenId : saved.selectedShip,
      difficulty: selectedDifficulty,
    });
  }

  function selectPrevShip() {
    audio.playUiClick();
    selectedShipIndex = (selectedShipIndex - 1 + shipIds.length) % shipIds.length;
    persistLobby();
    syncLobbySelection();
  }

  function selectNextShip() {
    audio.playUiClick();
    selectedShipIndex = (selectedShipIndex + 1) % shipIds.length;
    persistLobby();
    syncLobbySelection();
  }

  document.getElementById('ship-prev').addEventListener('click', selectPrevShip);
  document.getElementById('ship-next').addEventListener('click', selectNextShip);
  document.querySelectorAll('.difficulty-button').forEach((button) => {
    button.addEventListener('click', () => {
      audio.playUiClick();
      selectedDifficulty = button.dataset.difficulty;
      persistLobby();
      syncLobbySelection();
    });
  });
  syncLobbySelection();

  // Resize, orientation change & DPR handling (measures #arena-stage below the HUD)
  const arenaStage = document.getElementById('arena-stage');
  const remapEntitiesOnResize = (oldW, oldH, newW, newH) => {
    if (!oldW || !oldH || (oldW === newW && oldH === newH)) return;
    const sx = newW / oldW;
    const sy = newH / oldH;
    engine.player.x *= sx;
    engine.player.y *= sy;
    if (engine.boss?.active) {
      engine.boss.x *= sx;
      engine.boss.y *= sy;
      engine.boss.targetY = Math.min(180, Math.max(115, newH * 0.22));
    }
    for (const list of [engine.enemies, engine.projectiles, engine.pickups, engine.particles]) {
      for (let i = 0; i < list.length; i++) {
        if (!list[i].active) continue;
        list[i].x *= sx;
        list[i].y *= sy;
        if ('prevX' in list[i]) {
          list[i].prevX *= sx;
          list[i].prevY *= sy;
        }
      }
    }
  };

  const handleResize = () => {
    const stageRect = (arenaStage || shell).getBoundingClientRect();
    const shellRect = shell.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (stageRect.width > 0 && stageRect.height > 0) {
      const oldW = WORLD_CONFIG.WIDTH;
      const oldH = WORLD_CONFIG.HEIGHT;
      const inMenu =
        engine.state === GAME_STATE.TITLE ||
        engine.state === GAME_STATE.MENU ||
        engine.state === GAME_STATE.GAME_OVER;
      const crossedOrientation =
        Math.abs(stageRect.width - stageRect.height) > 50 &&
        (stageRect.height > stageRect.width && stageRect.width < 960) !== (oldH > oldW);

      if (inMenu || crossedOrientation) {
        setWorldDimensions(stageRect.width, stageRect.height, inMenu ? 'FIXED' : engine.arenaManager?.mode || 'FIXED');
        if (!inMenu) {
          remapEntitiesOnResize(oldW, oldH, WORLD_CONFIG.WIDTH, WORLD_CONFIG.HEIGHT);
        }
      }
      renderer.resize(stageRect.width, stageRect.height, dpr);
      const pad = WORLD_CONFIG.BOUNDARY_PADDING + engine.player.radius;
      engine.player.x = Math.max(pad, Math.min(WORLD_CONFIG.WIDTH - pad, engine.player.x));
      engine.player.y = Math.max(pad, Math.min(WORLD_CONFIG.HEIGHT - pad, engine.player.y));
    }
    ['title-stars', 'lobby-stars'].forEach((id) => {
      const starCanvas = document.getElementById(id);
      if (starCanvas) {
        starCanvas.style.width = `${shellRect.width}px`;
        starCanvas.style.height = `${shellRect.height}px`;
      }
    });
  };
  handleResize();

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined' && arenaStage) {
    resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(arenaStage);
  }
  const handleOrientationChange = () => {
    setTimeout(handleResize, 60);
  };
  window.addEventListener('orientationchange', handleOrientationChange);
  window.visualViewport?.addEventListener('resize', handleResize);

  // Auto-pause when tab becomes hidden
  const handleVisibilityChange = () => {
    if (document.hidden) {
      engine.pauseIfActive();
    }
  };

  let settingsReturnState = 'menu';
  const dropdown = document.getElementById('lobby-dropdown');

  const toggleDropdown = (force) => {
    if (!dropdown) return;
    const hide = typeof force === 'boolean' ? !force : !dropdown.classList.contains('hidden');
    dropdown.classList.toggle('hidden', hide);
    document.getElementById('btn-menu')?.setAttribute('aria-expanded', String(!hide));
  };

  const onOpenShipSelect = () => {
    audio.unlock();
    audio.playUiClick();
    engine.openShipSelect();
    syncLobbySelection();
  };

  const onStart = () => {
    audio.unlock();
    audio.playUiClick();
    const chosenId = shipIds[selectedShipIndex];
    const saved = storage.load();
    const unlockedShips = saved.unlockedShips || ['SHARKFIN', 'NOVAWING', 'IRONCOMET'];
    if (ui.activeOverlay === 'menu' && !unlockedShips.includes(chosenId)) {
      openShop('ships', `${SHIPS[chosenId].name} IS LOCKED — UNLOCK IN HANGAR.`);
      return;
    }
    engine.savedData = storage.updateLobbySelection({
      selectedShip: unlockedShips.includes(chosenId) ? chosenId : saved.selectedShip,
      difficulty: selectedDifficulty,
    });
    engine.startNewGame();
  };
  const onPause = () => engine.togglePause();
  const onResume = () => engine.togglePause();
  const onRestart = () => {
    audio.playUiClick();
    engine.startNewGame();
  };
  const onReturnMenu = () => {
    audio.playUiClick();
    engine.returnToMenu();
    syncLobbySelection();
  };
  const onReturnTitle = () => {
    audio.playUiClick();
    toggleDropdown(false);
    engine.returnToTitle();
  };

  const onOpenControls = () => {
    audio.playUiClick();
    toggleDropdown(false);
    ui.showOverlay('controls');
  };
  const onCloseControls = () => {
    audio.playUiClick();
    ui.showOverlay('menu');
  };

  const onOpenSettingsFromMenu = () => {
    audio.playUiClick();
    settingsReturnState = 'menu';
    toggleDropdown(false);
    ui.syncSettingsInputs(engine.savedData.settings);
    ui.showOverlay('settings');
  };

  let activeHangarTab = 'tech';
  const hangarTabButtons = document.querySelectorAll('.hangar-tab');
  const setShopStatus = (msg) => {
    if (ui.shopStatus) ui.shopStatus.textContent = msg;
  };

  const refreshHangar = () => {
    const data = storage.load();
    engine.savedData = data;
    ui.updateRecords(data);
    hangarTabButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === activeHangarTab);
    });
    ui.renderHangar(activeHangarTab, data, {
      onBuyTech: (techId) => {
        const res = MetaProgression.buyTech(storage, techId);
        if (res.ok) audio.playPowerup();
        else audio.playUiClick();
        setShopStatus(res.msg);
        refreshHangar();
      },
      onBuyEquip: (equipId) => {
        const res = MetaProgression.buyEquipment(storage, equipId);
        if (res.ok) audio.playPowerup();
        else audio.playUiClick();
        setShopStatus(res.msg);
        refreshHangar();
      },
      onUnlockShip: (shipId) => {
        const res = MetaProgression.unlockShip(storage, shipId);
        if (res.ok) {
          audio.playLevelUp();
          selectedShipIndex = Math.max(0, shipIds.indexOf(shipId));
          storage.updateLobbySelection({ selectedShip: shipId });
          syncLobbySelection();
        } else {
          audio.playUiClick();
        }
        setShopStatus(res.msg);
        refreshHangar();
      },
      onSelectShip: (shipId) => {
        audio.playUiClick();
        selectedShipIndex = Math.max(0, shipIds.indexOf(shipId));
        engine.savedData = storage.updateLobbySelection({ selectedShip: shipId });
        syncLobbySelection();
        setShopStatus(`${SHIPS[shipId].name} SELECTED FOR SORTIE.`);
        refreshHangar();
      },
    });
  };

  const openShop = (tab = activeHangarTab, customStatus = null) => {
    audio.unlock();
    audio.playUiClick();
    toggleDropdown(false);
    activeHangarTab = tab;
    refreshHangar();
    if (customStatus) setShopStatus(customStatus);
    ui.showOverlay('shop');
  };

  const onOpenSettingsFromPause = () => {
    settingsReturnState = 'pause';
    ui.syncSettingsInputs(engine.savedData.settings);
    ui.showOverlay('settings');
  };

  const onCloseSettings = () => {
    ui.showOverlay(settingsReturnState);
  };

  const onMuteChange = (e) => engine.updateSettings({ muted: e.target.checked });
  const onMasterVolChange = (e) => engine.updateSettings({ masterVolume: Number(e.target.value) / 100 });
  const onMusicVolChange = (e) => engine.updateSettings({ musicVolume: Number(e.target.value) / 100 });
  const onSfxVolChange = (e) => engine.updateSettings({ sfxVolume: Number(e.target.value) / 100 });
  const onShakeChange = (e) => engine.updateSettings({ screenShake: e.target.checked });
  const onTouchChange = (e) => engine.updateSettings({ touchMode: e.target.value });
  const onResetRecords = () => engine.resetRecords();

  const handleGlobalAudioUnlock = () => {
    audio.unlock();
  };
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, handleGlobalAudioUnlock, { capture: true, passive: true });
  });

  // Keyboard navigation for Title Screen, Ship Selection & Modals
  const handleMenuKeyDown = (e) => {
    if (e.repeat) return;
    const code = e.code;

    if (engine.state === GAME_STATE.TITLE && ui.activeOverlay === 'title') {
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        onStart();
      } else if (code === 'KeyH') {
        e.preventDefault();
        onOpenShipSelect();
      }
      return;
    }

    if (engine.state === GAME_STATE.MENU) {
      if (ui.activeOverlay === 'menu') {
        if (code === 'ArrowLeft' || code === 'KeyA') {
          e.preventDefault();
          selectPrevShip();
        } else if (code === 'ArrowRight' || code === 'KeyD') {
          e.preventDefault();
          selectNextShip();
        } else if (code === 'Enter' || code === 'Space') {
          e.preventDefault();
          onStart();
        } else if (code === 'Escape') {
          if (dropdown && !dropdown.classList.contains('hidden')) {
            toggleDropdown(false);
          } else {
            onReturnTitle();
          }
        }
      } else if (ui.activeOverlay === 'controls' && code === 'Escape') {
        onCloseControls();
      } else if (ui.activeOverlay === 'settings' && code === 'Escape') {
        onCloseSettings();
      } else if (ui.activeOverlay === 'shop' && code === 'Escape') {
        ui.showOverlay('menu');
      }
    }
  };

  // Bind DOM events
  const btnPlayNow = document.getElementById('btn-play-now');
  const btnPushStart = document.getElementById('btn-push-start');
  const btnHudMute = document.getElementById('btn-hud-mute');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnDismissOnboarding = document.getElementById('btn-dismiss-onboarding');
  const btnBackTitle = document.getElementById('btn-back-title');
  const btnStart = document.getElementById('btn-start');
  const btnControls = document.getElementById('btn-controls');
  const btnControlsBack = document.getElementById('btn-controls-back');
  const btnSettings = document.getElementById('btn-settings');
  const btnSettingsBack = document.getElementById('btn-settings-back');
  const btnResetRecords = document.getElementById('btn-reset-records');
  const btnPause = document.getElementById('btn-pause');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseRestart = document.getElementById('btn-pause-restart');
  const btnPauseSettings = document.getElementById('btn-pause-settings');
  const btnPauseMenu = document.getElementById('btn-pause-menu');
  const btnRestart = document.getElementById('btn-restart');
  const btnGameoverMenu = document.getElementById('btn-gameover-menu');
  const btnMenu = document.getElementById('btn-menu');
  const btnMenuControls = document.getElementById('btn-menu-controls');
  const btnMenuSettings = document.getElementById('btn-menu-settings');
  const btnMenuShop = document.getElementById('btn-menu-shop');
  const btnCoinPlus = document.getElementById('btn-coin-plus');
  const btnOpenHangarTab = document.getElementById('btn-open-hangar-tab');
  const btnShopBack = document.getElementById('btn-shop-back');

  window.addEventListener('resize', handleResize);
  window.addEventListener('keydown', handleMenuKeyDown);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  btnPlayNow?.addEventListener('click', onStart);
  btnPushStart?.addEventListener('click', onOpenShipSelect);
  btnHudMute?.addEventListener('click', () => {
    const nextMuted = !engine.savedData.settings.muted;
    engine.updateSettings({ muted: nextMuted });
  });
  btnFullscreen?.addEventListener('click', () => {
    try {
      if (!document.fullscreenElement) {
        (shell || document.documentElement).requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {}
  });
  btnDismissOnboarding?.addEventListener('click', () => engine.dismissOnboarding());
  btnBackTitle?.addEventListener('click', onReturnTitle);
  btnStart.addEventListener('click', onStart);
  btnControls.addEventListener('click', onOpenControls);
  btnControlsBack.addEventListener('click', onCloseControls);
  btnSettings.addEventListener('click', onOpenSettingsFromMenu);
  btnSettingsBack.addEventListener('click', onCloseSettings);
  btnResetRecords.addEventListener('click', onResetRecords);

  btnPause.addEventListener('click', onPause);
  btnResume.addEventListener('click', onResume);
  btnPauseRestart.addEventListener('click', onRestart);
  btnPauseSettings.addEventListener('click', onOpenSettingsFromPause);
  btnPauseMenu.addEventListener('click', onReturnMenu);

  btnRestart.addEventListener('click', onRestart);
  btnGameoverMenu.addEventListener('click', onReturnMenu);
  btnMenu?.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleDropdown();
  });
  btnMenuControls?.addEventListener('click', () => {
    toggleDropdown(false);
    onOpenControls();
  });
  btnMenuSettings?.addEventListener('click', () => {
    toggleDropdown(false);
    onOpenSettingsFromMenu();
  });
  btnMenuShop?.addEventListener('click', () => openShop('tech'));
  btnCoinPlus?.addEventListener('click', () => openShop('tech'));
  btnOpenHangarTab?.addEventListener('click', () => openShop('tech'));
  hangarTabButtons.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      audio.playUiClick();
      activeHangarTab = tabBtn.dataset.tab || 'tech';
      setShopStatus('');
      refreshHangar();
    });
  });
  btnShopBack?.addEventListener('click', () => {
    audio.playUiClick();
    ui.showOverlay('menu');
  });
  document.addEventListener('click', () => toggleDropdown(false));

  ui.settingMute?.addEventListener('change', onMuteChange);
  ui.settingMasterVol?.addEventListener('input', onMasterVolChange);
  ui.settingMasterVol?.addEventListener('change', onMasterVolChange);
  ui.settingMusicVol?.addEventListener('input', onMusicVolChange);
  ui.settingMusicVol?.addEventListener('change', onMusicVolChange);
  ui.settingSfxVol?.addEventListener('input', onSfxVolChange);
  ui.settingSfxVol?.addEventListener('change', onSfxVolChange);
  ui.settingShake.addEventListener('change', onShakeChange);
  ui.settingTouch.addEventListener('change', onTouchChange);

  engine.startLoop();
  platform.onLoadingStop();

  window.__VOID_RUNNER_AUDIO__ = audio;
  window.__VOID_RUNNER_ENGINE__ = engine;

  // Expose clean teardown for host environments if needed
  window.__VOID_RUNNER_DESTROY__ = () => {
    stopArcadeAnimations();
    resizeObserver?.disconnect();
    engine.destroy();
    input.destroy();
    audio.destroy();
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown'].forEach((evt) => {
      window.removeEventListener(evt, handleGlobalAudioUnlock, { capture: true });
    });
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('orientationchange', handleOrientationChange);
    window.visualViewport?.removeEventListener('resize', handleResize);
    window.removeEventListener('keydown', handleMenuKeyDown);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
