/* fizLOGOS · idealized analytical models, SI units. No dependencies. */
(function (g) {
  'use strict';
  const m = 0.001, qAbs = 0.001, v = 2;
  const N = 200, R = 20, a = 0.10, phi0 = 0.002;

  function lorentz(B, alpha, sign, t) {
    const angle = alpha * Math.PI / 180;
    const vp = alpha === 0 || alpha === 180 ? 0 : v * Math.sin(angle);
    const vs = alpha === 90 ? 0 : v * Math.cos(angle);
    const w = sign * qAbs * B / m;
    const theta = w * t;
    // x right, y up, s into the page. Series expansions include B = 0.
    const nearZero = Math.abs(theta) < 1e-5;
    const sinc = nearZero ? 1 - theta ** 2 / 6 : Math.sin(theta) / theta;
    const cosc = nearZero ? theta / 2 - theta ** 3 / 24 : (1 - Math.cos(theta)) / theta;
    const x = vp * t * sinc;
    const y = vp * t * cosc;
    const s = vs * t;
    const vx = vp * Math.cos(theta);
    const vy = vp * Math.sin(theta);
    const fx = -sign * qAbs * B * vy;
    const fy = sign * qAbs * B * vx;
    return {
      x, y, s, vx, vy, vs, vp, fx, fy,
      F: Math.hypot(fx, fy),
      r: B > 0 && vp > 0 ? m * vp / (qAbs * B) : null,
      E: 0.5 * m * (vx ** 2 + vy ** 2 + vs ** 2),
      power: fx * vx + fy * vy
    };
  }

  function induction(x,u) {
    const scaledDistance = x / a;
    const denominator = 1 + scaledDistance ** 2;
    const phi = phi0 / denominator ** 1.5;
    const derivative = -3 * phi0 * x / a ** 2 / denominator ** 2.5;
    const emf = u === 0 || x === 0 ? 0 : -N * derivative * u;
    return { phi, derivative, emf, I: emf / R };
  }

  const api = { lorentz, induction, constants: { m, qAbs, v, N, R, a, phi0 } };
  g.FizMGPhysics = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
