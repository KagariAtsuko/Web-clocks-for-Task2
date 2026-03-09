const LOCATIONS = [
  { code: "VN", city: "Hanoi, Vietnam", timeZone: "Asia/Ho_Chi_Minh" },
  { code: "MM", city: "Yangon, Myanmar", timeZone: "Asia/Yangon" },
  { code: "KR", city: "Seoul, Korea", timeZone: "Asia/Seoul" },
  { code: "JP", city: "Tokyo, Japan", timeZone: "Asia/Tokyo" },
  { code: "SG", city: "Singapore", timeZone: "Asia/Singapore" },
  { code: "MY", city: "Kuala Lumpur, Malaysia", timeZone: "Asia/Kuala_Lumpur" }
];

const timeFormatterCache = new Map();
const dateFormatterCache = new Map();

const clockGrid = document.getElementById("clockGrid");
const template = document.getElementById("clockCardTemplate");
const displayModeSelect = document.getElementById("displayMode");

const cards = LOCATIONS.map((location) => createClockCard(location));
applyDisplayMode(displayModeSelect.value);
updateAllClocks();
setInterval(updateAllClocks, 1000);

displayModeSelect.addEventListener("change", () => {
  applyDisplayMode(displayModeSelect.value);
});

function createClockCard(location) {
  const node = template.content.firstElementChild.cloneNode(true);
  const cityEl = node.querySelector(".city");
  const timeEl = node.querySelector(".digital-time");
  const dateEl = node.querySelector(".date-line");
  const canvas = node.querySelector(".clock-canvas");

  cityEl.textContent = `${location.code} ${location.city}`;
  node.dataset.timeZone = location.timeZone;

  clockGrid.appendChild(node);

  return {
    root: node,
    timeZone: location.timeZone,
    timeEl,
    dateEl,
    canvas,
    ctx: canvas.getContext("2d")
  };
}

function getTimeFormatter(timeZone) {
  if (!timeFormatterCache.has(timeZone)) {
    timeFormatterCache.set(
      timeZone,
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      })
    );
  }

  return timeFormatterCache.get(timeZone);
}

function getDateFormatter(timeZone) {
  if (!dateFormatterCache.has(timeZone)) {
    dateFormatterCache.set(
      timeZone,
      new Intl.DateTimeFormat("en-US", {
        timeZone,
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
      })
    );
  }

  return dateFormatterCache.get(timeZone);
}

function getTimeParts(now, timeZone) {
  const parts = getTimeFormatter(timeZone).formatToParts(now);
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return {
    hour: Number(byType.hour),
    minute: Number(byType.minute),
    second: Number(byType.second),
    timeLabel: `${byType.hour}:${byType.minute}:${byType.second}`
  };
}

function updateAllClocks() {
  const now = new Date();

  cards.forEach((card) => {
    const { hour, minute, second, timeLabel } = getTimeParts(now, card.timeZone);
    card.timeEl.textContent = timeLabel;
    card.dateEl.textContent = getDateFormatter(card.timeZone).format(now);

    drawAnalogClock(card.ctx, hour, minute, second);
  });
}

function applyDisplayMode(mode) {
  cards.forEach((card) => {
    card.root.classList.remove("digital", "analog");

    if (mode === "digital") {
      card.root.classList.add("digital");
    }

    if (mode === "analog") {
      card.root.classList.add("analog");
    }
  });
}

function drawAnalogClock(ctx, hour24, minute, second) {
  const size = ctx.canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.39;

  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#f7f7f8";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#5d7dea";
  ctx.stroke();

  ctx.fillStyle = "#4e6fe9";
  ctx.font = "700 15px Poppins";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let n = 1; n <= 12; n += 1) {
    const angle = (n * Math.PI) / 6 - Math.PI / 2;
    const x = Math.cos(angle) * (radius * 0.78);
    const y = Math.sin(angle) * (radius * 0.78);
    ctx.fillText(String(n), x, y);
  }

  const hourAngle = (((hour24 % 12) + minute / 60 + second / 3600) * Math.PI) / 6 - Math.PI / 2;
  const minuteAngle = ((minute + second / 60) * Math.PI) / 30 - Math.PI / 2;
  const secondAngle = (second * Math.PI) / 30 - Math.PI / 2;

  drawHand(ctx, hourAngle, radius * 0.45, 6, "#3f4042");
  drawHand(ctx, minuteAngle, radius * 0.64, 4, "#676767");
  drawHand(ctx, secondAngle, radius * 0.74, 2.2, "#ff5c4d");

  ctx.beginPath();
  ctx.arc(0, 0, 4.4, 0, Math.PI * 2);
  ctx.fillStyle = "#5d7dea";
  ctx.fill();

  ctx.restore();
}

function drawHand(ctx, angle, length, width, color) {
  ctx.save();
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(length, 0);
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}
