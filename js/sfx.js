/* =========================================================================
 * 다니랜드 - 효과음
 * 소리 파일 없이 브라우저가 직접 음을 만들어 냅니다.
 * ========================================================================= */

(function () {
  var ctx = null;

  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* 무시 */ } }
    return ctx;
  }

  function tone(freq, delay, duration, type, volume) {
    var ac = audio();
    if (!ac) return;
    var t0 = ac.currentTime + delay;
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.18, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  // 음이 미끄러지는 소리 — 높은 데서 낮은 데로 떨어지면 '뽁' 하고 말랑하게 들립니다.
  function sweep(from, to, delay, duration, type, volume) {
    var ac = audio();
    if (!ac) return;
    var t0 = ac.currentTime + delay;
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(to, t0 + duration);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.18, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  // 짧은 잡음 한 방 — '팡' 하고 터지는 소리는 음정이 아니라 잡음이라야 납니다.
  function burst(duration, volume) {
    var ac = audio();
    if (!ac) return;

    var t0 = ac.currentTime;
    var frames = Math.floor(ac.sampleRate * duration);
    var buffer = ac.createBuffer(1, frames, ac.sampleRate);
    var data = buffer.getChannelData(0);

    // 뒤로 갈수록 잦아드는 잡음
    for (var i = 0; i < frames; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }

    var src = ac.createBufferSource();
    var gain = ac.createGain();
    src.buffer = buffer;

    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  window.SFX = {
    unlock: function () { audio(); },

    tap: function () {
      tone(520, 0, 0.08, 'triangle', 0.10);
    },

    // 풍선 터뜨리기
    pop: function () {
      burst(0.09, 0.25);
      tone(880, 0, 0.05, 'triangle', 0.09);
    },

    // 부수기 — 젤리 괴물이 '뽁' 하고 터지는 소리.
    // n 은 몇 연속인지 — 이어서 터뜨릴수록 두 반음씩 올라가 신이 납니다 (열 번째에서 멈춤).
    smash: function (n) {
      var up = Math.pow(2, (Math.min(n || 1, 10) - 1) * 2 / 12);
      sweep(620 * up, 150 * up, 0, 0.15, 'sine', 0.28);
      burst(0.06, 0.12);
      tone(1400 * up, 0.05, 0.09, 'triangle', 0.05);
    },

    correct: function () {
      tone(784, 0,    0.16, 'triangle', 0.16); // 솔
      tone(988, 0.10, 0.16, 'triangle', 0.16); // 시
      tone(1319, 0.20, 0.30, 'triangle', 0.16); // 높은 미
    },

    // 구름 점프 — 구름을 밟고 통 튀는 소리 (high: 용수철 구름)
    boing: function (high) {
      sweep(high ? 260 : 300, high ? 980 : 560, 0, high ? 0.32 : 0.16, 'sine', 0.13);
    },

    // 낚시 — 바늘이 물에 들어갈 때 (첨벙)
    splash: function () {
      burst(0.14, 0.14);
      tone(190, 0, 0.14, 'sine', 0.08);
      tone(260, 0.06, 0.10, 'sine', 0.05);
    },

    // 케이크 가게 — 노래 한 음 · 초를 훅 끄기 · 크림을 짜거나 반죽을 젓는 소리
    note: function (freq, sec) { tone(freq, 0, sec * 0.95, 'triangle', 0.13); },
    puff: function () { burst(0.18, 0.12); sweep(420, 160, 0, 0.16, 'sine', 0.05); },
    squish: function () { sweep(180 + Math.random() * 60, 120, 0, 0.09, 'sine', 0.06); },

    // 카페 — 음료를 따르는 소리 (p: 찬 정도 0~1, 찰수록 높아짐)
    glug: function (p) {
      sweep(230 + p * 260, 340 + p * 420, 0, 0.13, 'sine', 0.09);
    },

    // 활쏘기 — 시위를 놓을 때 (퉁)
    twang: function () {
      sweep(320, 140, 0, 0.16, 'triangle', 0.16);
      burst(0.04, 0.06);
    },

    // 활쏘기 — 화살이 과녁 짚단에 꽂힐 때 (툭)
    thud: function () {
      burst(0.06, 0.12);
      tone(120, 0, 0.08, 'sine', 0.10);
    },

    // 지진과 화산 › 땅속 탐험 — 땅마다 다른 파는 소리
    dig: function (kind) {
      if (kind === 'soil') { burst(0.07, 0.07); tone(110, 0, 0.07, 'sine', 0.08); }
      else if (kind === 'rock') { burst(0.04, 0.09); tone(170 + Math.random() * 50, 0, 0.05, 'square', 0.03); }
      else if (kind === 'mantle') { burst(0.18, 0.05); tone(80, 0, 0.12, 'sine', 0.06); }   // 지글
      else if (kind === 'outer') { sweep(140, 320, 0, 0.14, 'sine', 0.07); }               // 꿀렁
      else { tone(1200 + Math.random() * 400, 0, 0.04, 'triangle', 0.04); burst(0.03, 0.06); }   // 쨍
    },

    // 땅이 우르르 흔들릴 때
    // 괴물이 으르렁 (폭탄 던지기) — 낮은 톱니 소리 셋이 떨며 내려감 + 거친 숨
    roar: function () {
      sweep(150, 48, 0, 1.1, 'sawtooth', 0.16);
      sweep(112, 40, 0.03, 1.2, 'sawtooth', 0.13);
      sweep(75, 34, 0.1, 1.1, 'square', 0.07);
      burst(0.7, 0.1);
    },
    rumble: function () {
      burst(0.7, 0.22);
      sweep(90, 38, 0, 0.7, 'sine', 0.22);
    },

    // 바다 탐험 — 잠수함 공기 방울(보글) · 만나는 곳의 수중 음파(핑) · 깊은 데서 몸통이 눌리는 소리(끼익)
    bubble: function () {
      sweep(260 + Math.random() * 120, 700, 0, 0.07, 'sine', 0.06);
      sweep(380 + Math.random() * 120, 900, 0.09, 0.06, 'sine', 0.04);
    },

    ping: function () {
      tone(1320, 0, 0.45, 'sine', 0.10);
      tone(1320, 0.3, 0.5, 'sine', 0.03);
    },

    creak: function () {
      sweep(110, 70, 0, 0.5, 'sawtooth', 0.025);
    },

    wrong: function () {
      tone(300, 0,    0.14, 'sine', 0.12);
      tone(220, 0.12, 0.22, 'sine', 0.12);
    },

    finish: function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tone(f, i * 0.14, 0.30, 'triangle', 0.16);
      });
    }
  };
})();
