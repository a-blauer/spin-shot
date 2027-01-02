// (NOTES 615) How long a line is, from its parts. The browser's own hypot makes a list of its numbers at every call and adds them up with great care; it is asked thousands of times a picture, and the lists pile up. This one comes before everything else (main.js).
const root = Math.sqrt;
Math.hypot = function hypot(a, b, c, d) {
  switch (arguments.length) {
    case 2: return root(a * a + b * b);
    case 3: return root(a * a + b * b + c * c);
    case 4: return root(a * a + b * b + c * c + d * d);
    default: { let s = 0; for (let i = 0; i < arguments.length; i++) s += arguments[i] * arguments[i]; return root(s); }
  }
};
export {};
