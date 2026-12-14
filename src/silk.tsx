import { useEffect, useRef } from "react";

type Curve = [number, number, number, number, number, number, number, number];
type Stop = [number, string];

// A band of light is made of fine strands interpolated between two cubic curves.
// Draw once at high resolution. The browser moves the layers as a whole.
function paint(canvas: HTMLCanvasElement, farLayer: boolean) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  ctx.setTransform(canvas.width / 1600, 0, 0, canvas.height / 800, 0, 0);
  ctx.clearRect(0, 0, 1600, 800);

  function fold(a: Curve, b: Curve, stops: Stop[], strands: number, opacity: number) {
    const color = ctx.createLinearGradient(0, 0, 1600, 0);
    stops.forEach(([at, shade]) => color.addColorStop(at, shade));
    ctx.strokeStyle = color;
    for (let i = 0; i < strands; i++) {
      const t = i / strands;
      const p = a.map((n, j) => n + (b[j] - n) * t);
      const shimmer = i % 9 === 0;
      ctx.lineWidth = shimmer ? 0.8 : 1.45;
      ctx.globalAlpha = Math.pow(1 - t, 1.35) * opacity * (shimmer ? 1.65 : 0.62);
      ctx.beginPath();
      ctx.moveTo(p[0],p[1]);
      ctx.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const blue: Stop[] = [
    [0, "#889fff"], [.28, "#b9cfff"], [.46, "#8fb6ff"], [.68, "#8290ff"], [1, "#708aff"]
  ];
  const pearl: Stop[] = [[0, "#d8f6ff"], [.38, "#ffffff"], [.7, "#eef3ff"], [1, "#ffffff"]];
  if (farLayer) {
    fold([-30, 590, 490, 1150, 1210, 640, 1660, 90],
      [-30, 765, 580, 780, 1250, 180, 1660, -150], blue, 275, .37);
    fold([-30, 610, 595, 1095, 1120, 615, 1660, 30],
      [-30, 395, 455, 870, 1105, 1040, 1660, 320], pearl, 220, .75);
    fold([-30, 620, 480, 1070, 1160, 640, 1660, 50],
      [-30, 440, 540, 955, 1190, 910, 1660, 370], blue, 50, .24);
    return;
  }
  fold([-60, 505, 470, 1130, 1060, 515, 1680, 570],
    [-60, 775, 480, 450, 1060, 1090, 1680, 240], blue, 245, .41);
  fold([-60, 505, 480, 1120, 1060, 530, 1680, 575],
    [-60, 650, 370, 1080, 1270, 385, 1680, 755], pearl, 124, .76);
  fold([-60, 493, 460, 1100, 1050, 455, 1680, 584],
    [-60, 625, 485, 880, 1300, 395, 1680, 400], blue, 54, .27);
  fold([-60, 830, 375, 540, 1090, 1250, 1680, 220],
    [-60, 940, 665, 380, 1160, 975, 1680, 540], pearl, 185, .65);
}

export function Silk() {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (back.current) paint(back.current, true);
    if (front.current) paint(front.current, false);
  }, []);
  return (
    <div className="silk" aria-hidden="true">
      <canvas ref={back} width="2400" height="1200" />
      <canvas ref={front} width="2400" height="1200" />
    </div>
  );
}
