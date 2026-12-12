export class InputManager {
  constructor({
    joystickZone,
    joystickBase,
    joystickKnob,
    aimZone,
    aimBase,
    aimKnob,
    fireButton,
    boostButton,
    skillButton,
    canvas,
    onPausePress,
    onUpgradeHotkey,
  }) {
    this.joystickZone = joystickZone;
    this.joystickBase = joystickBase;
    this.joystickKnob = joystickKnob;
    this.boostButton = boostButton;
    this.skillButton = skillButton;
    this.canvas = canvas;
    this.aimZone = aimZone;
    this.aimBase = aimBase;
    this.aimKnob = aimKnob;
    this.fireButton = fireButton;
    this.onPausePress = onPausePress;
    this.onUpgradeHotkey = onUpgradeHotkey;

    this.keys = new Set();
    this.boostQueued = false;
    this.skillQueued = false;
    this.mobileFiring = false;

    this.joyActive = false;
    this.joyPointerId = null;
    this.joyTouchId = null;
    this.joyVector = { x: 0, y: 0 };
    this.maxJoyRadius = 38;
    this.deadzone = 0.12;

    this.gameplayActive = false;
    this.lastTouchTimestamp = 0;

    this.mouseAim = { x: 0, y: -1, active: false };
    this.mouseCanvasPos = { x: 0, y: 0, active: false };
    this.mouseFiring = false;

    this.aimVector = { x: 0, y: -1, active: false };
    this.aimActive = false;
    this.aimPointerId = null;
    this.aimTouchId = null;

    this.firePointerId = null;
    this.fireTouchId = null;
    this.boostPointerId = null;
    this.boostTouchId = null;

    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);
    this.boundWindowBlur = this.clearInputs.bind(this);

    this.boundMouseMove = this.handleMouseMove.bind(this);
    this.boundMouseDown = this.handleMouseDown.bind(this);
    this.boundMouseUp = this.handleMouseUp.bind(this);

    // Multi-touch TouchEvent handlers (primary for mobile devices & touch emulation)
    this.boundJoyTouchStart = this.handleJoyTouchStart.bind(this);
    this.boundAimTouchStart = this.handleAimTouchStart.bind(this);
    this.boundFireTouchStart = this.handleFireTouchStart.bind(this);
    this.boundBoostTouchStart = this.handleBoostTouchStart.bind(this);
    this.boundSkillTouchStart = this.handleSkillTouchStart.bind(this);
    this.boundCanvasTouchGuard = this.handleCanvasTouchGuard.bind(this);
    this.boundWindowTouchMove = this.handleWindowTouchMove.bind(this);
    this.boundWindowTouchEnd = this.handleWindowTouchEnd.bind(this);

    // Non-touch PointerEvent handlers (for mouse/pen testing with Touch Controls = Always On)
    this.boundJoyPointerDown = this.handleJoyPointerDown.bind(this);
    this.boundAimPointerDown = this.handleAimPointerDown.bind(this);
    this.boundFirePointerDown = this.handleFirePointerDown.bind(this);
    this.boundBoostPointerDown = this.handleBoostPointerDown.bind(this);
    this.boundWindowPointerMove = this.handleWindowPointerMove.bind(this);
    this.boundWindowPointerEnd = this.handleWindowPointerEnd.bind(this);

    this.attach();
  }

  attach() {
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundWindowBlur);

    window.addEventListener('mousemove', this.boundMouseMove);
    window.addEventListener('mousedown', this.boundMouseDown);
    window.addEventListener('mouseup', this.boundMouseUp);
    if (this.canvas) {
      this.canvas.addEventListener('contextmenu', (event) => event.preventDefault());
      this.canvas.addEventListener('touchstart', this.boundCanvasTouchGuard, { passive: false });
      this.canvas.addEventListener('touchmove', this.boundCanvasTouchGuard, { passive: false });
    }

    if (this.joystickZone) {
      this.joystickZone.addEventListener('touchstart', this.boundJoyTouchStart, { passive: false });
      this.joystickZone.addEventListener('pointerdown', this.boundJoyPointerDown, { passive: false });
    }
    if (this.aimZone) {
      this.aimZone.addEventListener('touchstart', this.boundAimTouchStart, { passive: false });
      this.aimZone.addEventListener('pointerdown', this.boundAimPointerDown, { passive: false });
    }
    if (this.fireButton) {
      this.fireButton.addEventListener('touchstart', this.boundFireTouchStart, { passive: false });
      this.fireButton.addEventListener('pointerdown', this.boundFirePointerDown, { passive: false });
    }
    if (this.boostButton) {
      this.boostButton.addEventListener('touchstart', this.boundBoostTouchStart, { passive: false });
      this.boostButton.addEventListener('pointerdown', this.boundBoostPointerDown, { passive: false });
    }
    if (this.skillButton) {
      this.skillButton.addEventListener('touchstart', this.boundSkillTouchStart, { passive: false });
    }

    window.addEventListener('touchmove', this.boundWindowTouchMove, { passive: false });
    window.addEventListener('touchend', this.boundWindowTouchEnd, { passive: false });
    window.addEventListener('touchcancel', this.boundWindowTouchEnd, { passive: false });

    window.addEventListener('pointermove', this.boundWindowPointerMove, { passive: false });
    window.addEventListener('pointerup', this.boundWindowPointerEnd);
    window.addEventListener('pointercancel', this.boundWindowPointerEnd);
  }

  findTouch(touchList, id) {
    if (id === null || !touchList) return null;
    for (let i = 0; i < touchList.length; i++) {
      if (touchList[i].identifier === id) return touchList[i];
    }
    return null;
  }

  handleCanvasTouchGuard(e) {
    if (!this.gameplayActive) return;
    this.lastTouchTimestamp = performance.now();
    e.preventDefault();
  }

  // ---- TOUCH EVENTS (multi-touch by identifier) ----
  handleJoyTouchStart(e) {
    if (!this.gameplayActive) return;
    this.lastTouchTimestamp = performance.now();
    e.preventDefault();
    if (this.joyTouchId !== null) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    this.joyTouchId = t.identifier;
    this.joyActive = true;
    this.updateJoystickFromCoords(t.clientX, t.clientY);
  }

  handleAimTouchStart(e) {
    if (!this.gameplayActive) return;
    this.lastTouchTimestamp = performance.now();
    e.preventDefault();
    if (this.aimTouchId !== null) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    this.aimTouchId = t.identifier;
    this.aimActive = true;
    this.updateAimFromCoords(t.clientX, t.clientY);
  }

  handleFireTouchStart(e) {
    if (!this.gameplayActive) return;
    this.lastTouchTimestamp = performance.now();
    e.preventDefault();
    if (this.fireTouchId !== null) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    this.fireTouchId = t.identifier;
    this.mobileFiring = true;
    this.fireButton?.classList.add('active');
  }

  handleBoostTouchStart(e) {
    if (!this.gameplayActive) return;
    this.lastTouchTimestamp = performance.now();
    e.preventDefault();
    const t = e.changedTouches?.[0];
    if (!t) return;
    if (this.boostTouchId === null) {
      this.boostTouchId = t.identifier;
      this.boostQueued = true;
      this.boostButton?.classList.add('active');
    }
  }

  handleSkillTouchStart(e) {
    if (!this.gameplayActive) return;
    this.lastTouchTimestamp = performance.now();
    e.preventDefault();
    this.skillQueued = true;
    this.skillButton?.classList.add('active');
    setTimeout(() => this.skillButton?.classList.remove('active'), 160);
  }

  handleWindowTouchMove(e) {
    if (!this.gameplayActive) return;
    const hasActiveControlTouch =
      this.joyTouchId !== null ||
      this.aimTouchId !== null ||
      this.fireTouchId !== null ||
      this.boostTouchId !== null;
    if (!hasActiveControlTouch) return;

    this.lastTouchTimestamp = performance.now();
    e.preventDefault();

    const joyTouch = this.findTouch(e.changedTouches, this.joyTouchId);
    if (joyTouch) {
      this.updateJoystickFromCoords(joyTouch.clientX, joyTouch.clientY);
    }

    const aimTouch = this.findTouch(e.changedTouches, this.aimTouchId);
    if (aimTouch) {
      this.updateAimFromCoords(aimTouch.clientX, aimTouch.clientY);
    }
  }

  handleWindowTouchEnd(e) {
    this.lastTouchTimestamp = performance.now();
    if (this.findTouch(e.changedTouches, this.joyTouchId)) {
      this.resetJoyControl();
    }
    if (this.findTouch(e.changedTouches, this.aimTouchId)) {
      this.resetAimControl();
    }
    if (this.findTouch(e.changedTouches, this.fireTouchId)) {
      this.resetFireControl();
    }
    if (this.findTouch(e.changedTouches, this.boostTouchId)) {
      this.resetBoostControl();
    }
  }

  // ---- NON-TOUCH POINTER FALLBACK (mouse testing of virtual touch UI) ----
  handleJoyPointerDown(e) {
    if (e.pointerType === 'touch' || !this.gameplayActive) return;
    e.preventDefault();
    if (this.joyPointerId !== null) return;
    this.joyPointerId = e.pointerId;
    this.joyActive = true;
    this.updateJoystickFromCoords(e.clientX, e.clientY);
  }

  handleAimPointerDown(e) {
    if (e.pointerType === 'touch' || !this.gameplayActive) return;
    e.preventDefault();
    if (this.aimPointerId !== null) return;
    this.aimPointerId = e.pointerId;
    this.aimActive = true;
    this.updateAimFromCoords(e.clientX, e.clientY);
  }

  handleFirePointerDown(e) {
    if (e.pointerType === 'touch' || !this.gameplayActive) return;
    e.preventDefault();
    if (this.firePointerId !== null) return;
    this.firePointerId = e.pointerId;
    this.mobileFiring = true;
    this.fireButton?.classList.add('active');
  }

  handleBoostPointerDown(e) {
    if (e.pointerType === 'touch' || !this.gameplayActive) return;
    e.preventDefault();
    if (this.boostPointerId !== null) return;
    this.boostPointerId = e.pointerId;
    this.boostQueued = true;
    this.boostButton?.classList.add('active');
  }

  handleWindowPointerMove(e) {
    if (e.pointerType === 'touch') return;
    if (this.joyActive && e.pointerId === this.joyPointerId) {
      e.preventDefault();
      this.updateJoystickFromCoords(e.clientX, e.clientY);
    }
    if (this.aimActive && e.pointerId === this.aimPointerId) {
      e.preventDefault();
      this.updateAimFromCoords(e.clientX, e.clientY);
    }
  }

  handleWindowPointerEnd(e) {
    if (e.pointerType === 'touch') return;
    if (e.pointerId === this.joyPointerId) this.resetJoyControl();
    if (e.pointerId === this.aimPointerId) this.resetAimControl();
    if (e.pointerId === this.firePointerId) this.resetFireControl();
    if (e.pointerId === this.boostPointerId) this.resetBoostControl();
  }

  resetJoyControl() {
    this.joyActive = false;
    this.joyPointerId = null;
    this.joyTouchId = null;
    this.joyVector.x = 0;
    this.joyVector.y = 0;
    if (this.joystickKnob) {
      this.joystickKnob.style.transform = 'translate(0px, 0px)';
    }
  }

  resetAimControl() {
    this.aimActive = false;
    this.aimPointerId = null;
    this.aimTouchId = null;
    this.aimVector.active = false;
    if (this.aimKnob) {
      this.aimKnob.style.transform = 'translate(0px, 0px)';
    }
  }

  resetFireControl() {
    this.firePointerId = null;
    this.fireTouchId = null;
    this.mobileFiring = false;
    this.fireButton?.classList.remove('active');
  }

  resetBoostControl() {
    this.boostPointerId = null;
    this.boostTouchId = null;
    this.boostButton?.classList.remove('active');
  }

  updateJoystickFromCoords(clientX, clientY) {
    if (!this.joystickBase) return;
    const rect = this.joystickBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = Math.max(20, rect.width * 0.32);
    const clamped = Math.min(dist, radius);
    const angle = Math.atan2(dy, dx);

    const knobX = Math.cos(angle) * clamped;
    const knobY = Math.sin(angle) * clamped;
    if (this.joystickKnob) {
      this.joystickKnob.style.transform = `translate(${knobX}px, ${knobY}px)`;
    }

    const norm = clamped / radius;
    if (norm < this.deadzone) {
      this.joyVector.x = 0;
      this.joyVector.y = 0;
    } else {
      const scaled = (norm - this.deadzone) / (1 - this.deadzone);
      this.joyVector.x = Math.cos(angle) * scaled;
      this.joyVector.y = Math.sin(angle) * scaled;
    }
  }

  updateAimFromCoords(clientX, clientY) {
    if (!this.aimBase) return;
    const rect = this.aimBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = Math.max(20, rect.width * 0.32);
    const clamped = Math.min(dist, radius);
    if (dist > 0.01) {
      dx = (dx / dist) * clamped;
      dy = (dy / dist) * clamped;
    }
    if (this.aimKnob) {
      this.aimKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    const norm = clamped / radius;
    if (norm >= this.deadzone) {
      this.aimVector.x = dx / clamped;
      this.aimVector.y = dy / clamped;
      this.aimVector.active = true;
    } else {
      this.aimVector.active = false;
    }
  }

  // ---- DESKTOP MOUSE & KEYBOARD ----
  isRecentTouch(e) {
    if (e?.sourceCapabilities?.firesTouchEvents) return true;
    return performance.now() - this.lastTouchTimestamp < 650;
  }

  handleMouseMove(e) {
    if (!this.canvas || !this.gameplayActive || this.isRecentTouch(e)) return;
    const rect = this.canvas.getBoundingClientRect();
    this.mouseCanvasPos.x = e.clientX - rect.left;
    this.mouseCanvasPos.y = e.clientY - rect.top;
    this.mouseCanvasPos.active = true;
    this.mouseAim.x = this.mouseCanvasPos.x - rect.width / 2;
    this.mouseAim.y = this.mouseCanvasPos.y - rect.height / 2;
    this.mouseAim.active = true;
  }

  handleMouseDown(e) {
    if (e.button !== 0 || !this.gameplayActive || this.isRecentTouch(e)) return;
    if (e.target?.closest?.('button, input, select, a, .overlay-screen, .touch-controls')) return;
    e.preventDefault();
    this.mouseFiring = true;
  }

  handleMouseUp(e) {
    if (e.button === 0) this.mouseFiring = false;
  }

  handleKeyDown(e) {
    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (code === 'Escape' || code === 'KeyP') {
        this.onPausePress?.();
        return;
      }
      if (this.gameplayActive && (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight')) {
        this.boostQueued = true;
      }
      if (this.gameplayActive && (code === 'KeyE' || code === 'KeyQ')) {
        this.skillQueued = true;
      }
      if (code === 'Digit1' || code === 'Numpad1') this.onUpgradeHotkey?.(0);
      if (code === 'Digit2' || code === 'Numpad2') this.onUpgradeHotkey?.(1);
      if (code === 'Digit3' || code === 'Numpad3') this.onUpgradeHotkey?.(2);
    }

    this.keys.add(code);
  }

  handleKeyUp(e) {
    this.keys.delete(e.code);
  }

  getMoveVector() {
    let kx = 0;
    let ky = 0;

    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky += 1;

    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      return { x: kx / len, y: ky / len };
    }

    return { x: this.joyVector.x, y: this.joyVector.y };
  }

  getAimVector(player, playerScreenPos = null) {
    if (this.aimVector.active) {
      return { x: this.aimVector.x, y: this.aimVector.y, active: true };
    }
    if (this.mouseCanvasPos.active) {
      const originX = playerScreenPos ? playerScreenPos.x : (this.canvas ? this.canvas.clientWidth / 2 : 0);
      const originY = playerScreenPos ? playerScreenPos.y : (this.canvas ? this.canvas.clientHeight / 2 : 0);
      const dx = this.mouseCanvasPos.x - originX;
      const dy = this.mouseCanvasPos.y - originY;
      const len = Math.hypot(dx, dy);
      if (len > 1) return { x: dx / len, y: dy / len, active: true };
    }
    if (this.mouseAim.active) {
      const dx = this.mouseAim.x;
      const dy = this.mouseAim.y;
      const len = Math.hypot(dx, dy);
      if (len > 1) return { x: dx / len, y: dy / len, active: true };
    }
    return { x: Math.cos(player.angle), y: Math.sin(player.angle), active: false };
  }

  isShooting() {
    if (!this.gameplayActive) return false;
    return this.mouseFiring || this.mobileFiring;
  }

  consumeBoost() {
    const triggered = this.boostQueued;
    this.boostQueued = false;
    return triggered;
  }

  consumeSkill() {
    const triggered = this.skillQueued;
    this.skillQueued = false;
    return triggered;
  }

  clearInputs() {
    this.keys.clear();
    this.boostQueued = false;
    this.skillQueued = false;
    this.mouseFiring = false;
    this.mouseAim.active = false;
    this.mouseCanvasPos.active = false;
    this.resetJoyControl();
    this.resetAimControl();
    this.resetFireControl();
    this.resetBoostControl();
  }

  static isTouchDevice() {
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia?.('(pointer: coarse)').matches
    );
  }

  destroy() {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundWindowBlur);

    window.removeEventListener('mousemove', this.boundMouseMove);
    window.removeEventListener('mousedown', this.boundMouseDown);
    window.removeEventListener('mouseup', this.boundMouseUp);

    if (this.canvas) {
      this.canvas.removeEventListener('touchstart', this.boundCanvasTouchGuard);
      this.canvas.removeEventListener('touchmove', this.boundCanvasTouchGuard);
    }
    if (this.joystickZone) {
      this.joystickZone.removeEventListener('touchstart', this.boundJoyTouchStart);
      this.joystickZone.removeEventListener('pointerdown', this.boundJoyPointerDown);
    }
    if (this.aimZone) {
      this.aimZone.removeEventListener('touchstart', this.boundAimTouchStart);
      this.aimZone.removeEventListener('pointerdown', this.boundAimPointerDown);
    }
    if (this.fireButton) {
      this.fireButton.removeEventListener('touchstart', this.boundFireTouchStart);
      this.fireButton.removeEventListener('pointerdown', this.boundFirePointerDown);
    }
    if (this.boostButton) {
      this.boostButton.removeEventListener('touchstart', this.boundBoostTouchStart);
      this.boostButton.removeEventListener('pointerdown', this.boundBoostPointerDown);
    }
    if (this.skillButton) {
      this.skillButton.removeEventListener('touchstart', this.boundSkillTouchStart);
    }

    window.removeEventListener('touchmove', this.boundWindowTouchMove);
    window.removeEventListener('touchend', this.boundWindowTouchEnd);
    window.removeEventListener('touchcancel', this.boundWindowTouchEnd);

    window.removeEventListener('pointermove', this.boundWindowPointerMove);
    window.removeEventListener('pointerup', this.boundWindowPointerEnd);
    window.removeEventListener('pointercancel', this.boundWindowPointerEnd);
  }
}
