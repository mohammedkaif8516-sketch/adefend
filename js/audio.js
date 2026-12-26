(function (RR) {
  'use strict';

  /* === ANCHOR: AUDIO_CORE === */
  var ctx = null;
  var muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playUiClick(pitch) {
    var ac = ensureContext();
    if (!ac) return;
    var now = ac.currentTime;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch || 340, now);
    osc.frequency.exponentialRampToValueAtTime((pitch || 340) * 0.65, now + 0.055);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  function suspend() {
    if (ctx && ctx.state === 'running') {
      ctx.suspend().catch(function () {});
    }
  }

  function resume() {
    if (!muted && ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  }

  function tone(freqStart, freqEnd, dur, type, vol, delay) {
    var ac = ensureContext();
    if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(vol || 0.05, t0);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  }

  function playArrow() {
    tone(520, 260, 0.06, 'triangle', 0.04, 0);
  }

  function playSpell(kind) {
    if (kind === 'ember_brazier') {
      tone(190, 95, 0.14, 'sawtooth', 0.045, 0);
    } else {
      tone(440, 620, 0.1, 'sine', 0.045, 0);
    }
  }

  function playGold() {
    tone(660, 660, 0.06, 'sine', 0.04, 0);
    tone(880, 880, 0.09, 'sine', 0.04, 0.055);
  }

  function playUpgrade(isAscended) {
    tone(392, 392, 0.09, 'triangle', 0.05, 0);
    tone(494, 494, 0.09, 'triangle', 0.05, 0.07);
    tone(587, 587, 0.14, 'triangle', 0.055, 0.14);
    if (isAscended) {
      tone(784, 784, 0.24, 'sine', 0.06, 0.21);
    }
  }

  function playVictory() {
    tone(392, 392, 0.11, 'triangle', 0.055, 0);
    tone(494, 494, 0.11, 'triangle', 0.055, 0.1);
    tone(587, 587, 0.13, 'triangle', 0.06, 0.2);
    tone(784, 784, 0.28, 'triangle', 0.065, 0.32);
  }

  function playDefeat() {
    tone(294, 247, 0.18, 'sawtooth', 0.045, 0);
    tone(220, 165, 0.32, 'sawtooth', 0.05, 0.16);
  }

  RR.AUDIO = {
    playUiClick: playUiClick,
    playArrow: playArrow,
    playSpell: playSpell,
    playGold: playGold,
    playUpgrade: playUpgrade,
    playVictory: playVictory,
    playDefeat: playDefeat,
    suspend: suspend,
    resume: resume,
    setMuted: function (v) { muted = !!v; },
    isMuted: function () { return muted; }
  };
})(window.RR = window.RR || {});