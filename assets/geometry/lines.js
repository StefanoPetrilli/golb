// Line, segment and ray on one plane, in the same style as the parabola plots.
document.addEventListener('DOMContentLoaded', function () {
  var cv = document.getElementById('plane-canvas');
  if (!cv) return;
  var c = cv.getContext('2d');
  var view = { x0: -1, x1: 7, y0: -1, y1: 7 };
  var figures = [
    { name: 'line', kind: 'line', color: '#1f77b4', A: [1, 4], B: [5, 6] },
    { name: 'segment', kind: 'segment', color: '#2ca02c', A: [1, 3], B: [5, 5] },
    { name: 'ray', kind: 'ray', color: '#d62728', A: [1, 2], B: [5, 4] }
  ];
  function px(x) { return (x - view.x0) / (view.x1 - view.x0) * cv.width; }
  function py(y) { return cv.height - (y - view.y0) / (view.y1 - view.y0) * cv.height; }

  // Grid only.
  c.clearRect(0, 0, cv.width, cv.height);
  c.strokeStyle = '#ddd';
  c.lineWidth = 1;
  for (var gx = Math.ceil(view.x0); gx <= view.x1; gx++) {
    c.beginPath(); c.moveTo(px(gx), 0); c.lineTo(px(gx), cv.height); c.stroke();
  }
  for (var gy = Math.ceil(view.y0); gy <= view.y1; gy++) {
    c.beginPath(); c.moveTo(0, py(gy)); c.lineTo(cv.width, py(gy)); c.stroke();
  }

  figures.forEach(function (f, i) {
    // P(t) = A + t(B - A). A line keeps every t, a ray keeps t >= 0, a segment keeps 0 <= t <= 1.
    // Large t values run off the canvas, which clips them.
    var t0 = f.kind === 'line' ? -10 : 0, t1 = f.kind === 'segment' ? 1 : 10;
    function at(t) { return [f.A[0] + t * (f.B[0] - f.A[0]), f.A[1] + t * (f.B[1] - f.A[1])]; }
    c.strokeStyle = c.fillStyle = f.color;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(px(at(t0)[0]), py(at(t0)[1]));
    c.lineTo(px(at(t1)[0]), py(at(t1)[1]));
    c.stroke();

    c.font = 'bold 14px sans-serif';
    [['A', f.A], ['B', f.B]].forEach(function (p) {
      c.beginPath(); c.arc(px(p[1][0]), py(p[1][1]), 4, 0, 2 * Math.PI); c.fill();
      c.fillText(p[0], px(p[1][0]) + 6, py(p[1][1]) - 6);
    });

    // Legend in the top-left corner: colored stroke and name.
    var ly = 18 + i * 18;
    c.beginPath(); c.moveTo(8, ly - 5); c.lineTo(28, ly - 5); c.stroke();
    c.font = '13px sans-serif';
    c.fillStyle = '#333';
    c.fillText(f.name, 34, ly);
  });
});
