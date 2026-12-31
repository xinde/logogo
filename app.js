const $ = (s) => document.querySelector(s);
const input = $("#input"),
  paint = $("#paint"),
  numbers = $("#numbers"),
  statusBox = $("#status");
const dialog = $("#panel"),
  content = $("#content"),
  canvas = $(".sheet canvas"),
  ctx = canvas.getContext("2d");
const paths = {
  fold: "M3 4H21V20H3ZM10 4V20M17 9L14 12L17 15",
  search: "M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21",
  down: "M6 9L12 15L18 9",
  plus: "M5 12H19M12 5V19",
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  folder: "M2 7V4H9L12 7H22V20H2V7H20",
  save: "M4 3H17L21 7V21H3V3ZM8 3V10H16V3M8 21V15H16V21",
  code: "M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21",
  undo: "M9 4L3 10L9 16M4 10H14Q21 10 21 19",
  redo: "M15 4L21 10L15 16M20 10H10Q3 10 3 19",
  trash: "M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17",
  play: "M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z",
  stop: "M5 5H19V19H5Z",
  check: "M21 12A9 9 0 1 1 12 3M8 11L12 15L21 5",
  ok: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M7 12L11 16L17 9",
  palette:
    "M12 22A10 10 0 1 1 22 12Q22 16 17 15Q13 15 15 19Q16 22 12 22M6 12h1M9 7h1M14 6h1M17 10h1",
  grid: "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  broom: "M21 2L13 10M10 8L16 14L10 22L2 14ZM7 11L13 17M14 21H22",
  download: "M12 3V16M6 10L12 16L18 10M3 15V21H21V15",
  expand: "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",
  speed: "M3 18A10 10 0 1 1 21 18ZM12 14L17 8",
  star: "M12 2L15.2 8.3L22 9.4L17 14.5L18.3 21.5L12 18L5.7 21.5L7 14.5L2 9.4L8.8 8.3Z",
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<path d="${paths[name]}"/>`;
  return svg;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.prepend(icon(el.dataset.icon)));
const samples = [
  [
    "彩虹花",
    "; 让小龟画一朵彩虹花\ncs\nsetpensize 3\nrepeat 12 [\n  setpc repcount + 7\n  repeat 36 [fd 16 rt 10]\n  rt 30\n]",
    "#ebf4ff",
  ],
  [
    "五角星",
    '; 每次右转 144 度\ncs\nsetpc "orange\nsetpensize 6\npu setxy -150 48 pd\nrt 90\nrepeat 5 [fd 300 rt 144]',
    "#fff6de",
  ],
  [
    "正方形",
    '; 四条边一样长\ncs\nsetpc "dodgerblue\nsetpensize 5\npu setxy -110 -110 pd\nrepeat 4 [\n  fd 220\n  rt 90\n]',
    "#e6f7ff",
  ],
  [
    "小房子",
    '; 先画墙，再画屋顶\ncs\nsetpensize 5\npu setxy -100 -145 pd\nsetpc "coral\nrepeat 4 [fd 200 rt 90]\nfd 200\nsetpc "deeppink\nrt 45 fd 141.42 rt 90 fd 141.42\npu setxy -30 -145 pd\nseth 0\nrepeat 2 [fd 95 rt 90 fd 60 rt 90]',
    "#ffedef",
  ],
  [
    "螺旋线",
    '; 每走一次就多走 2 步\ncs\nsetpc "blueviolet\nsetpensize 4\nrepeat 90 [\n  fd repcount * 2\n  rt 60\n]',
    "#f3edff",
  ],
  [
    "雪花",
    '; 让六根树枝围成一圈\ncs\nsetpc "lightseagreen\nsetpensize 5\nrepeat 6 [\n  repeat 3 [\n    fd 46 lt 45 fd 42 bk 42\n    rt 90 fd 42 bk 42 lt 45\n  ]\n  fd 56 bk 194 rt 60\n]',
    "#e0f9f1",
  ],
  [
    "三角形",
    'cs\nsetpc "tomato\npu setxy -120 -100 pd\nrt 30\nrepeat 3 [fd 240 rt 120]',
    "#fff0e7",
  ],
  [
    "风车",
    "cs\nrepeat 6 [\n  setpc repcount + 8\n  repeat 3 [fd 165 rt 120]\n  rt 60\n]",
    "#e8f6ff",
  ],
  [
    "万花筒",
    "cs\nrepeat 12 [\n  setpc repcount + 7\n  repeat 4 [fd 130 rt 90]\n  rt 30\n]",
    "#fff2f9",
  ],
];
const hints = [
  "把 fd 16 改成 fd 10，花会变多大？",
  "把 300 改成 200，星星会变小吗？",
  "把 220 改成 120，试试画小方块。",
  "把 deeppink 换成 blue，给屋顶换色。",
  "把 90 改成 45，螺旋线还剩几圈？",
  "把 6 和 60 换成 8 和 45，看看雪花。",
  "把 240 换成 100，三角形会变小吗？",
  "试试把最后的 rt 60 改成 rt 30。",
  "把 130 改成 90，看看花纹怎么变。",
];
const docs = [
  [
    "移动转向",
    "cmd",
    [
      ["前进", "fd 80", "让小龟向前走 80 步。数字越大，走得越远。", "forward"],
      ["后退", "bk 50", "向后走 50 步，小龟的朝向保持不变。", "back"],
      ["右转", "rt 90", "向右转 90 度，像拐过一个直角。", "right"],
      ["左转", "lt 45", "向左转 45 度，连续转两次就是 90 度。", "left"],
    ],
  ],
  [
    "画笔颜色",
    "pen",
    [
      [
        "换颜色",
        'setpc "red',
        '换红笔。也可以试试 "blue 或 "green，颜色词只加开头的双引号。',
        "setpencolor",
      ],
      ["彩虹色", "setpc 8", "用数字选颜色。8 到 19 是这里的 12 种彩虹色。"],
      ["线条粗细", "setpensize 4", "把线条调到 4 步宽。"],
      ["抬笔", "pu", "抬起画笔，移动时不留线。", "penup"],
      ["落笔", "pd", "放下画笔，继续画线。", "pendown"],
      ["清屏", "cs", "清空画布，回到中心朝上。", "clearscreen"],
    ],
  ],
  [
    "循环控制",
    "loop",
    [
      [
        "重复",
        "repeat 4 [fd 90 rt 90]",
        "重复方括号里的动作 4 次，画出正方形。",
      ],
      [
        "第几次",
        "repeat 5 [fd repcount * 10]",
        "repcount 从 1 开始，每次比上一次多走 10 步。",
      ],
      ["等待", "wait 60", "暂停 1 秒，每秒有 60 拍。"],
    ],
  ],
  [
    "数学运算",
    "math",
    [
      ["加法", "print 2 + 3", "在舞台下方显示 2 加 3 的结果。"],
      ["减法", "print 8 - 3", "8 减 3 等于 5。减号两边记得留空格。"],
      ["乘法", "print 4 * 5", "星号代表乘法，4 乘 5 等于 20。"],
      ["除法", "print 12 / 3", "斜线代表除法，12 除以 3 等于 4。"],
      [
        "随机数",
        "fd random 100",
        "随机前进 0 到 99 步。多运行几次，看看有什么不同。",
      ],
    ],
  ],
  [
    "变量函数",
    "variable",
    [
      [
        "变量",
        'make "size 80\nfd :size',
        "把 80 存进变量 size，加冒号可以取出这个数。",
      ],
      [
        "新指令",
        "to box :n\n  repeat 4 [fd :n rt 90]\nend\nbox 100",
        "用 to 和 end 定义一个新指令 box，再让它画边长为 100 的正方形。",
      ],
      [
        "注释",
        "; 画一条直线",
        "分号后面是给人看的注释，小龟会跳过这一行剩下的文字。",
      ],
    ],
  ],
  [
    "位置与显示",
    "position",
    [
      ["回中心", "home", "回到中心，面向上方。记得先抬笔，避免画出连线。"],
      [
        "去坐标",
        "setxy 60 80",
        "移到坐标 (60, 80)，向右是 X 正方向，向上是 Y 正方向。",
      ],
      ["朝向", "seth 90", "面向右方，0 朝上，180 朝下。", "setheading"],
      ["隐藏", "ht", "隐藏小龟，只看图画。", "hideturtle"],
      ["显示", "st", "重新显示小龟。", "showturtle"],
    ],
  ],
];
const colors = new Map();
for (const [, tone, items] of docs) {
  for (const [, code, , alias] of items) {
    const word = code.split(/\s/)[0];
    if (!colors.has(word)) colors.set(word, tone);
    if (alias) colors.set(alias, tone);
  }
}
function element(tag, text, click) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (click) el.onclick = click;
  return el;
}
function message(text, error = false) {
  statusBox.classList.toggle("error", error);
  statusBox.replaceChildren(
    error ? "⚠ " : icon("ok"),
    document.createTextNode(text),
  );
}
let historyList = [],
  current = -1,
  active = null;
function sync() {
  paint.scrollLeft = input.scrollLeft;
  paint.scrollTop = numbers.scrollTop = input.scrollTop;
}
input.onscroll = sync;
function highlight(badLine) {
  const lines = input.value.split("\n");
  numbers.replaceChildren();
  paint.replaceChildren();
  lines.forEach((line, i) => {
    const num = element("span", String(i + 1));
    if (i + 1 === badLine) num.className = "bad";
    numbers.append(num, "\n");
    for (const token of line.match(
      /;.*|"[^\s\]]+|:[\w]+|\d+(?:\.\d+)?|[a-z]+|[^a-z0-9";:]+|./gi,
    ) || []) {
      const span = element("span", token);
      span.className = token.startsWith(";")
        ? "comment"
        : /^[":]/.test(token)
          ? "str"
          : /^\d/.test(token)
            ? "num"
            : /^(repeat|repcount|if|forever)$/i.test(token)
              ? "loop"
              : /^end$/i.test(token)
                ? "variable"
                : /^[a-z]/i.test(token)
                  ? colors.get(token.toLowerCase()) || "cmd"
                  : "";
      paint.append(span);
    }
    paint.append("\n");
  });
  sync();
}
function brackets() {
  const stack = [],
    pairs = { "]": "[", ")": "(", "}": "{" };
  for (const [i, line] of input.value.split("\n").entries()) {
    for (const c of line.replace(/\\.|;.*/g, "")) {
      if ("[({".includes(c)) stack.push([c, i + 1]);
      if (pairs[c] && stack.pop()?.[0] !== pairs[c])
        return [i + 1, `检查一下 ${c} 前面有没有 ${pairs[c]}`];
    }
  }
  if (stack.length) {
    const [c, i] = stack.pop();
    return [i, `${c} 还缺一个配对的 ${"]})"["[{(".indexOf(c)]}`];
  }
}
function changed(record = true) {
  cancel();
  const bad = brackets();
  highlight(bad?.[0]);
  message(
    bad ? `第 ${bad[0]} 行，${bad[1]}` : "点击「检查代码」看看有没有写错",
    !!bad,
  );
  if (record && historyList[current] !== input.value) {
    historyList.splice(++current);
    historyList.push(input.value);
    if (historyList.length > 100) {
      historyList.shift();
      current--;
    }
  }
  $("#undo").disabled = current < 1;
  $("#redo").disabled = current === historyList.length - 1;
}
input.oninput = () => changed();
function load(code, record = true) {
  input.value = code;
  input.scrollTop = input.scrollLeft = 0;
  changed(record);
}
$("#undo").onclick = () => load(historyList[--current], false);
$("#redo").onclick = () => load(historyList[++current], false);
$("#erase").onclick = () => {
  load("");
  input.focus();
};
function insert(text) {
  input.setRangeText(text, input.selectionStart, input.selectionEnd, "end");
  changed();
  input.focus();
}
input.onkeydown = (e) => {
  if (e.key === "Tab" && !e.shiftKey) {
    e.preventDefault();
    insert("  ");
  }
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    run();
  }
};
function locate(x = 0, y = 0, heading = 0, visible = true) {
  const marker = $("#cursor"),
    angle = ((Math.round(heading) % 360) + 360) % 360;
  marker.hidden = !visible;
  marker.style.left = `${50 + x / 7.2}%`;
  marker.style.top = `${50 - y / 5.4}%`;
  marker.style.rotate = angle + "deg";
  $("#pos").textContent =
    `X: ${Math.round(x)}　Y: ${Math.round(y)}　方向: ${angle}°`;
}
function cancel() {
  if (!active) return;
  clearTimeout(active.timer);
  active.terminate();
  active = null;
  $("#run").replaceChildren(icon("play"), "运行代码");
  $("#check").disabled = false;
}
function explain(error) {
  const unknown = error.match(/Don't know how to (.+)/i),
    space = error.match(/Need a space between (\S+) and (\S+)/i),
    missing = error.match(/Not enough inputs for (\S+)/i);
  const word = unknown?.[1] || missing?.[1] || (space && space[1] + space[2]);
  if (word) {
    const matches = input.value.split("\n").flatMap((l, i) =>
      l
        .split(";")[0]
        .toUpperCase()
        .split(/[\s\[\]()]+/)
        .includes(word.toUpperCase())
        ? [i + 1]
        : [],
    );
    const line = matches.length === 1 ? matches[0] : 0;
    highlight(line);
    return (
      (line ? `第 ${line} 行，` : "") +
      (unknown
        ? `小龟不认识「${word}」，去语法手册查查拼写吧。`
        : space
          ? `加个空格，写成 ${space[1]} ${space[2]}`
          : `${word} 后面还需要内容，看看手册里的例子吧。`)
    );
  }
  if (/Expected number/.test(error)) return "这里需要一个数字，例如 fd 80。";
  if (/Unexpected end|Expected expression/.test(error))
    return "指令还没写完，看看末尾是否少了数字。";
  return "再检查一下代码。" + error.slice(0, 140);
}
function run(check = false, instant = false) {
  cancel();
  highlight();
  if (!input.value.trim()) return message("先写一句 fd 80 试试吧。", true);
  const bad = brackets();
  if (bad) {
    highlight(bad[0]);
    return message(`第 ${bad[0]} 行，${bad[1]}`, true);
  }
  const worker = (active = new Worker("engine.js"));
  $("#run").replaceChildren(icon("stop"), "停止");
  $("#check").disabled = true;
  message(check ? "正在检查代码…" : "小龟正在画画…");
  function fail(text) {
    cancel();
    message(text, true);
  }
  worker.timer = setTimeout(
    () => fail("已到 20 秒，试试减少重复次数或缩短 wait 等待时间。"),
    20000,
  );
  worker.onerror = () => fail("画笔没有加载好，请使用新版浏览器并刷新页面。");
  worker.onmessage = ({ data: d }) => {
    if (worker !== active) return;
    if (d.error) return fail(explain(d.error));
    if (!check) {
      ctx.clearRect(0, 0, 1440, 1080);
      ctx.drawImage(d.image, 0, 0);
      d.image.close();
      locate(d.x, d.y, d.heading, d.visible);
      $("output").hidden = !d.output;
      $("output").textContent = d.output;
    }
    if (d.done) {
      cancel();
      const hint = hints[samples.findIndex((s) => s[1] === input.value)];
      const result = /\bto\s/i.test(input.value)
        ? "试跑成功，记得也试试调用自己定义的指令。"
        : "试跑成功，可以运行啦！";
      message(check ? result : hint || "画好啦！试着改个数字再运行吧。");
    }
  };
  worker.postMessage({
    code: input.value,
    check,
    animate:
      instant || check || matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : +$("#speed").value,
  });
}
$("#run").onclick = () => {
  if (active) {
    cancel();
    message("已停止");
  } else run();
};
$("#check").onclick = () => run(true);
$("#clear").onclick = () => {
  cancel();
  ctx.clearRect(0, 0, 1440, 1080);
  locate();
  $("output").hidden = true;
  message("画布清空了，运行代码可以重画。");
};
$("#grid").onclick = (e) =>
  e.currentTarget.setAttribute(
    "aria-pressed",
    $(".stage").classList.toggle("dots"),
  );
$("#expand").onclick = () => $(".board").classList.toggle("big");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $(".board").classList.remove("big");
});
$("#download").onclick = () => {
  const paper = canvas.cloneNode(),
    c = paper.getContext("2d");
  c.fillStyle = "white";
  c.fillRect(0, 0, 1440, 1080);
  c.drawImage(canvas, 0, 0);
  const a = element("a", "");
  a.href = paper.toDataURL();
  a.download = "小龟画作.png";
  a.click();
};
function openPanel(title) {
  $("#title").textContent = title;
  content.replaceChildren();
  dialog.showModal();
  content.scrollTop = 0;
}
$("#close").onclick = () => dialog.close();
function choose(code) {
  dialog.close();
  load(code);
  run(false, true);
  $("main").scrollIntoView({ block: "nearest" });
}
const gallery = element("div", "");
gallery.className = "gallery";
function buildGallery() {
  samples.forEach(([name, code, bg]) => {
    const btn = element("button", name, () => choose(code));
    btn.className = "sample";
    btn.style.setProperty("--bg", bg);
    const preview = element("canvas", "");
    preview.width = preview.height = 150;
    btn.prepend(preview);
    gallery.append(btn);
    const worker = new Worker("engine.js");
    worker.onmessage = ({ data }) => {
      worker.terminate();
      if (!data.image) return console.error(data.error);
      preview.getContext("2d").drawImage(data.image, 280, 100, 880, 880, 0, 0, 150, 150);
      data.image.close();
    };
    worker.postMessage({
      code: code.replace(/setpensize \d+/g, "").replace("cs", "cs setpensize 10"),
    });
  });
}
$("#examples").onclick = () => {
  openPanel("选择一个例子");
  if (!gallery.childElementCount) buildGallery();
  Array.from(gallery.children).forEach((button, i) => {
    button.setAttribute("aria-current", String(samples[i][1] === input.value));
  });
  content.append(gallery);
};
const manual = $("#manual"),
  guide = $("#guide"),
  groups = $("#groups"),
  query = $("#query");
const narrow = matchMedia("(max-width: 1000px)");
let collapsed = false;
function layoutManual() {
  if (manual.open) manual.close();
  if (!narrow.matches && !collapsed) manual.open = true;
  guide.setAttribute("aria-expanded", String(manual.open));
}
layoutManual();
narrow.onchange = layoutManual;
guide.onclick = () => {
  if (narrow.matches) manual.showModal();
  else {
    collapsed = false;
    layoutManual();
    query.focus();
  }
  guide.setAttribute("aria-expanded", "true");
};
manual.onclose = () => guide.setAttribute("aria-expanded", String(manual.open));
$("#fold").onclick = () => {
  if (!narrow.matches) collapsed = true;
  manual.close();
  guide.setAttribute("aria-expanded", "false");
  guide.focus();
};
manual.onclick = (e) => {
  if (e.target === manual && e.clientX > manual.getBoundingClientRect().right)
    manual.close();
};

function addCommand(code) {
  if (narrow.matches) manual.close();
  const before = input.value.slice(0, input.selectionStart),
    after = input.value.slice(input.selectionEnd);
  const line = before.split("\n").pop(),
    indent = line.match(/^\s*/)[0];
  const prefix = line.trim() ? "\n" + indent : "";
  const suffix = after && !after.startsWith("\n") ? "\n" + indent : "";
  const block = prefix + code.replaceAll("\n", "\n" + indent);
  insert(block + suffix);
  const pos = before.length + block.length;
  input.setSelectionRange(pos, pos);
  const y =
    (input.value.slice(0, pos).split("\n").length - 1) *
    parseFloat(getComputedStyle(input).lineHeight);
  if (y < input.scrollTop || y + 65 > input.scrollTop + input.clientHeight)
    input.scrollTop = Math.max(0, y - input.clientHeight / 2);
  sync();
}
const tip = element("div", "");
tip.className = "detail";
tip.hidden = true;
document.body.append(tip);
function hideTip() {
  tip.hidden = true;
}
groups.onscroll = hideTip;
window.addEventListener("scroll", hideTip);
window.addEventListener("resize", hideTip);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideTip();
});
const marker = element("div", "");
marker.className = "drop-line";
marker.hidden = true;
$(".source").append(marker);
let dragging = "";
function commandButton([name, code, help, alias]) {
  const button = element("button", name, () => {
    hideTip();
    addCommand(code);
  });
  const snippet =
    code.split(/[\n\[]/)[0].trim() +
    (code.includes("[") && !code.includes("\n") ? " [ … ]" : "");
  button.append(
    element("code", name === "第几次" ? "repcount" : snippet),
    icon("plus"),
    element("small", help),
  );
  button.setAttribute("aria-description", help + " " + code);
  const explain = () => {
    if (narrow.matches || dragging) return;
    tip.replaceChildren(
      element("strong", alias ? `${name} · ${alias}` : name),
      element("div", help),
      element("code", code),
    );
    const box = button.getBoundingClientRect();
    tip.hidden = false;
    tip.style.left = box.right + 14 + "px";
    tip.style.top =
      Math.max(6, Math.min(box.top, innerHeight - tip.offsetHeight - 8)) + "px";
  };
  button.onmouseenter = explain;
  button.onfocus = explain;
  button.onmouseleave = hideTip;
  button.onblur = hideTip;
  button.draggable = true;
  button.ondragstart = (e) => {
    if (narrow.matches) {
      e.preventDefault();
      return;
    }
    hideTip();
    dragging = code;
    e.dataTransfer.effectAllowed = "copy";
    e.dataTransfer.setData("text/plain", code);
  };
  button.ondragend = () => {
    dragging = "";
    marker.hidden = true;
  };
  return button;
}
function dropLine(e) {
  const style = getComputedStyle(input),
    h = parseFloat(style.lineHeight),
    top = parseFloat(style.paddingTop) - input.scrollTop;
  const lines = input.value.split("\n");
  const i = Math.max(
    0,
    Math.min(
      lines.length,
      Math.round((e.clientY - input.getBoundingClientRect().top - top) / h),
    ),
  );
  marker.style.top =
    Math.min(input.clientHeight - 3, Math.max(0, top + i * h)) + "px";
  return i === lines.length
    ? input.value.length
    : lines.slice(0, i).join("\n").length + (i ? 1 : 0);
}
input.ondragover = (e) => {
  if (dragging) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    dropLine(e);
    marker.hidden = false;
  }
};
input.ondragleave = () => (marker.hidden = true);
input.ondrop = (e) => {
  if (!dragging) return;
  e.preventDefault();
  marker.hidden = true;
  const offset = dropLine(e);
  input.setSelectionRange(offset, offset);
  addCommand(dragging);
};
const expanded = new Set(["移动转向"]);
function renderManual() {
  const term = query.value.trim().toLowerCase();
  groups.replaceChildren();
  hideTip();
  for (const [name, tone, items] of docs) {
    const matches = items.filter((item) =>
      [name, ...item].join(" ").toLowerCase().includes(term),
    );
    if (!matches.length) continue;
    const group = element("details", ""),
      summary = element("summary", name);
    group.className = tone;
    summary.append(icon("down"));
    group.open = !!term || expanded.has(name);
    group.ontoggle = () => {
      if (!term && group.isConnected) {
        if (group.open) expanded.add(name);
        else expanded.delete(name);
      }
    };
    group.append(summary, ...matches.map(commandButton));
    groups.append(group);
  }
  if (!groups.children.length)
    groups.append(element("p", "没找到，试试「前进」或「重复」。"));
  groups.scrollTop = 0;
}
query.oninput = renderManual;
renderManual();
const storageKey = "logogo.works.v1";
function works() {
  const items = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
  if (
    !Array.isArray(items) ||
    !items.every(
      (item) =>
        typeof item?.name === "string" && typeof item?.code === "string",
    )
  )
    throw Error("作品格式错误");
  return items;
}
$("#save").onclick = () => {
  if (!input.value.trim()) return message("写几行代码再保存吧。", true);
  openPanel("保存作品");
  const name = element("input", "");
  name.maxLength = 40;
  name.value = samples.find((s) => s[1] === input.value)?.[0] || "我的画作";
  name.setAttribute("aria-label", "作品名");
  const note = element(
    "p",
    "作品保存在这台设备的当前浏览器里，同名作品会分别保留。",
  );
  const save = element("button", "保存到我的作品", () => {
    if (!name.value.trim()) {
      note.textContent = "给作品起个名字吧。";
      return;
    }
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify([
          { name: name.value.trim(), code: input.value },
          ...works(),
        ]),
      );
      dialog.close();
      message("已保存到「我的作品」");
    } catch {
      note.textContent =
        "无法读写本地作品。请先复制代码，原来的作品没有被覆盖。";
    }
  });
  save.id = "confirm";
  content.append(name, note, save);
  name.focus();
  name.select();
};
$("#works").onclick = () => {
  openPanel("我的作品");
  let items;
  try {
    items = works();
  } catch {
    content.textContent = "无法读取本地作品，请检查浏览器的存储设置。";
    return;
  }
  if (!items.length)
    content.textContent =
      "这里还没有作品。点击「保存作品」，就能在这个浏览器里再次打开它。";
  for (const item of items) {
    const row = element("div", "");
    row.className = "row";
    row.append(
      element("span", item.name),
      element("button", "打开", () => choose(item.code)),
    );
    content.append(row);
  }
};
const updateDraftKey = "logogo.update-draft.v1";
let draft;
try {
  draft = JSON.parse(sessionStorage.getItem(updateDraftKey));
  sessionStorage.removeItem(updateDraftKey);
} catch {
  // Private browsing can disable storage.
}
const restoring = typeof draft?.code === "string";
load(restoring ? draft.code : samples[0][1]);
locate();
if (restoring) {
  input.setSelectionRange(draft.start, draft.end);
  input.scrollTop = draft.scrollTop;
  input.scrollLeft = draft.scrollLeft;
  sync();
  message("已更新，代码已保留。点击运行代码重新绘图。");
} else {
  run(false, true);
}
