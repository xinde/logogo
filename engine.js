// Each run owns a fresh interpreter, offscreen canvas and cancellable worker.
self.CanvasRenderingContext2D = OffscreenCanvasRenderingContext2D;
self.requestAnimationFrame = () => {}; // the UI draws the turtle separately
importScripts("vendor/logo.js", "vendor/turtle.js", "vendor/floodfill.js");

onmessage = async ({ data: { code, animate, check } }) => {
  let output = "",
    timer;
  try {
    const paper = new OffscreenCanvas(1440, 1080);
    const ctx = paper.getContext("2d");
    const turtle = new CanvasTurtle(
      ctx,
      new OffscreenCanvas(1, 1).getContext("2d"),
      1440,
      1080,
    );
    turtle.scrunch = [2, 2];
    turtle.bgcolor = "transparent";
    turtle.color = "#3979eb";
    turtle.penwidth = 3;
    ctx.lineCap = "round";
    const logo = new LogoInterpreter(
      turtle,
      {
        write(...words) {
          output = (output + words.join("")).slice(-1500);
        },
        clear() {
          output = "";
        },
        read() {
          throw Error("暂不支持键盘输入，请把内容直接写进代码里。");
        },
      },
      () => {},
    );
    const colors = [
      "#fc547b",
      "#ff774b",
      "#ffac24",
      "#f4c72a",
      "#85c937",
      "#24c586",
      "#00b9c5",
      "#29a4fb",
      "#4973fc",
      "#7955ef",
      "#af53ef",
      "#ec52ba",
    ];
    if (check) {
      const wait = logo.routines.get("wait");
      logo.routines.set(
        "wait",
        Object.assign(function (time) {
          return wait.call(this, Number.isFinite(+time) ? 0 : time);
        }, wait),
      );
    }
    if (animate) {
      let delay = 0;
      for (const name of ["fd", "forward", "bk", "back"]) {
        const move = logo.routines.get(name);
        const paced = async function (distance) {
          const result = move.call(this, distance);
          delay += Math.min(180, Math.abs(distance) / 5) * animate;
          if (delay >= 30) {
            await new Promise((resolve) => setTimeout(resolve, delay));
            delay = 0;
          }
          return result;
        };
        logo.routines.set(name, Object.assign(paced, move));
      }
    }
    await logo.run(
      colors.map((c, i) => `setpalette ${i + 8} "${c}`).join("\n"),
    );
    function send(done) {
      const { x, y, heading, visible } = turtle;
      const state = { done, x, y, heading, visible, output };
      if (check) return postMessage(state);
      const copy = new OffscreenCanvas(paper.width, paper.height);
      copy.getContext("2d").drawImage(paper, 0, 0);
      const image = copy.transferToImageBitmap();
      postMessage({ ...state, image }, [image]);
    }
    if (animate) timer = setInterval(() => send(false), 50);
    await logo.run(code);
    send(true);
  } catch (error) {
    postMessage({ error: error.message || String(error) });
  } finally {
    clearInterval(timer);
  }
};
