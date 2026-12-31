(function () {
  const data = window.RECAP_2026;
  if (!data) return;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function maxOf(list) {
    return list.reduce((m, item) => Math.max(m, item.n), 0);
  }

  function renderBars(target, list, peakLabel) {
    const max = maxOf(list) || 1;
    target.innerHTML = list.map((item) => {
      const peak = item.label === peakLabel ? " is-peak" : "";
      const width = Math.max(4, Math.round((item.n / max) * 100));
      return (
        '<div class="bar-row' + peak + '" data-label="' + item.label + '">' +
          '<div class="lab">' + item.label + "</div>" +
          '<div class="track"><div class="fill" data-width="' + width + '"></div></div>' +
          '<div class="val">' + item.n + "</div>" +
        "</div>"
      );
    }).join("");
    requestAnimationFrame(() => {
      $$(".fill", target).forEach((el) => {
        el.style.width = el.getAttribute("data-width") + "%";
      });
    });
  }

  const charts = {
    weekday: { list: data.rhythm.weekdays, peak: data.rhythm.highlight.weekday },
    hour: { list: data.rhythm.hours, peak: data.rhythm.highlight.hour },
    month: { list: data.rhythm.months, peak: data.rhythm.highlight.month }
  };

  const chartEl = $("#rhythmChart");
  const noteEl = $("#rhythmNote");
  function showChart(key) {
    const conf = charts[key];
    renderBars(chartEl, conf.list, conf.peak);
    const peakItem = conf.list.find((item) => item.label === conf.peak);
    const unit = key === "month" ? "月度高峰" : key === "hour" ? "时段高峰" : "星期高峰";
    noteEl.textContent = unit + "：" + conf.peak + " · " + peakItem.n + " 次提交";
    $$(".rhythm-tabs button").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-chart") === key);
    });
  }
  $$(".rhythm-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => showChart(btn.getAttribute("data-chart")));
  });
  showChart("hour");

  const card = $("#holoCard");
  const stage = $("#holoStage");
  function setTilt(clientX, clientY) {
    const rect = card.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 16;
    const ry = (x - 0.5) * 18;
    card.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
    card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
    card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
  }
  function resetTilt() {
    card.style.transform = "rotateX(0deg) rotateY(0deg)";
    card.style.setProperty("--mx", "50%");
    card.style.setProperty("--my", "28%");
  }
  if (card && stage) {
    stage.addEventListener("pointermove", (e) => setTilt(e.clientX, e.clientY));
    stage.addEventListener("pointerleave", resetTilt);
    stage.addEventListener("pointerup", resetTilt);
    resetTilt();
  }

  const navLinks = $$(".section-nav a");
  const sections = navLinks
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);
  function syncNav() {
    let current = sections[0];
    const y = window.scrollY + 120;
    sections.forEach((sec) => {
      if (sec.offsetTop <= y) current = sec;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", current && a.getAttribute("href") === "#" + current.id);
    });
  }
  window.addEventListener("scroll", syncNav, { passive: true });
  syncNav();

  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "已复制";
        setTimeout(() => { btn.textContent = "复制提示词"; }, 1600);
      } catch (err) {
        btn.textContent = "请手动复制";
      }
    });
  });

  const shareCard = $("#shareCard");
  const statusLine = $("#shareStatus");
  $$("[data-format]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const post = btn.getAttribute("data-format") === "post";
      shareCard.classList.toggle("is-post", post);
      $$("[data-format]").forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  function wrapText(ctx, text, maxWidth) {
    const chars = Array.from(text);
    const lines = [];
    let line = "";
    chars.forEach((ch) => {
      const next = line + ch;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line = next;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawShare(format) {
    const share = data.upNext.share;
    const canvas = document.createElement("canvas");
    const post = format === "post";
    canvas.width = post ? 1080 : 1080;
    canvas.height = post ? 1920 : 1080;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0c0e14";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const grd = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grd.addColorStop(0, "#1a2030");
    grd.addColorStop(1, "#0c0e14");
    ctx.fillStyle = grd;
    ctx.fillRect(48, 48, canvas.width - 96, canvas.height - 96);

    ctx.fillStyle = "#d4b483";
    ctx.font = "28px sans-serif";
    ctx.fillText("平野 · 2026 年度总结", 96, 140);

    ctx.fillStyle = "#f3eee4";
    ctx.font = "72px serif";
    ctx.fillText(share.persona, 96, 240);

    ctx.fillStyle = "rgba(243,238,228,0.78)";
    ctx.font = "32px sans-serif";
    let y = 310;
    wrapText(ctx, share.personaDefinition, canvas.width - 192).forEach((line) => {
      ctx.fillText(line, 96, y);
      y += 46;
    });

    y += 24;
    share.topWins.forEach((win, i) => {
      ctx.fillStyle = "#d4b483";
      ctx.font = "28px sans-serif";
      ctx.fillText(String(i + 1).padStart(2, "0"), 96, y);
      ctx.fillStyle = "#f3eee4";
      wrapText(ctx, win, canvas.width - 260).forEach((line, idx) => {
        ctx.fillText(line, 160, y + idx * 40);
      });
      y += 70;
    });

    y += 20;
    const boxW = (canvas.width - 192 - 32) / 3;
    share.roleStats.forEach((stat, i) => {
      const x = 96 + i * (boxW + 16);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(x, y, boxW, 140);
      ctx.fillStyle = "#f0d7a8";
      ctx.font = "48px serif";
      ctx.fillText(stat.value, x + 20, y + 70);
      ctx.fillStyle = "rgba(243,238,228,0.6)";
      ctx.font = "24px sans-serif";
      wrapText(ctx, stat.label, boxW - 36).forEach((line, idx) => {
        ctx.fillText(line, x + 20, y + 108 + idx * 28);
      });
    });

    if (post) {
      y += 200;
      ctx.fillStyle = "rgba(243,238,228,0.72)";
      ctx.font = "30px sans-serif";
      wrapText(ctx, share.caption, canvas.width - 192).forEach((line) => {
        ctx.fillText(line, 96, y);
        y += 44;
      });
    }

    ctx.fillStyle = "rgba(243,238,228,0.45)";
    ctx.font = "24px sans-serif";
    ctx.fillText("pingyeai.cn/2026", 96, canvas.height - 90);
    return canvas;
  }

  $("#downloadShare").addEventListener("click", () => {
    const format = shareCard.classList.contains("is-post") ? "post" : "square";
    const canvas = drawShare(format);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "pingye-2026-" + format + ".png";
    a.click();
    statusLine.textContent = "已保存";
  });

  $("#copyCaption").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(data.upNext.share.caption);
      statusLine.textContent = "配文已复制";
    } catch (err) {
      statusLine.textContent = "配文暂未复制成功，可手动复制下方文字。";
    }
  });
})();
