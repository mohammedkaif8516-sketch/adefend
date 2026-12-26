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

  RR.AUDIO = {
    playUiClick: playUiClick,
    suspend: suspend,
    resume: resume,
    setMuted: function (v) { muted = !!v; },
    isMuted: function () { return muted; }
  };
})(window.RR = window.RR || {});