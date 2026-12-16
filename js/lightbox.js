/* 작품 페이지 이미지 확대 보기
   - 이미지를 누르면 크게 열림 (Enter/Space로도 열림)
   - 열린 이미지 더 확대/축소: 마우스 휠, 두 손가락 벌리기, + − 버튼(+ − 키), 더블클릭(두 번 탭)
   - 확대한 상태에서는 끌어서 옮겨 보기, 1:1 버튼(0 키)으로 처음 크기
   - ← → 키나 화살표 버튼으로 같은 작품의 이전/다음 이미지 (넘기면 확대는 처음으로)
   - Esc, CLOSE 버튼, 어두운 바깥 부분을 누르면 닫힘
   플립북 책장은 그대로 클릭해서 넘기는 방식이라 여기서 다루지 않음 */
(function () {
  const SELECTOR = ".detail-gallery img";
  const MIN = 1, MAX = 5, STEP = 1.5, DOUBLE = 2.5;
  let box, figure, imgEl, countEl, prevBtn, nextBtn, closeBtn, zoomInBtn, zoomOutBtn, resetBtn, zoomText;
  let list = [], index = 0, opener = null;
  let scale = 1, tx = 0, ty = 0;
  const pointers = new Map();
  let dragStart = null, pinchStart = null, moved = false, lastTap = 0;

  function build() {
    box = document.createElement("div");
    box.className = "lightbox";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "이미지 크게 보기");
    box.innerHTML = `
      <button class="lb-close" type="button" aria-label="확대 보기 닫기">CLOSE ✕</button>
      <button class="lb-nav lb-prev" type="button" aria-label="이전 이미지">←</button>
      <figure class="lb-figure"><img class="lb-img" alt="" draggable="false"></figure>
      <button class="lb-nav lb-next" type="button" aria-label="다음 이미지">→</button>
      <div class="lb-tools">
        <button class="lb-tool lb-zoom-out" type="button" aria-label="축소">−</button>
        <span class="lb-zoom-text" aria-live="polite">100%</span>
        <button class="lb-tool lb-zoom-in" type="button" aria-label="확대">+</button>
        <button class="lb-tool lb-reset" type="button" aria-label="처음 크기로">1:1</button>
      </div>
      <p class="lb-count" aria-live="polite"></p>`;
    document.body.appendChild(box);
    figure = box.querySelector(".lb-figure");
    imgEl = box.querySelector(".lb-img");
    countEl = box.querySelector(".lb-count");
    prevBtn = box.querySelector(".lb-prev");
    nextBtn = box.querySelector(".lb-next");
    closeBtn = box.querySelector(".lb-close");
    zoomInBtn = box.querySelector(".lb-zoom-in");
    zoomOutBtn = box.querySelector(".lb-zoom-out");
    resetBtn = box.querySelector(".lb-reset");
    zoomText = box.querySelector(".lb-zoom-text");

    prevBtn.addEventListener("click", () => show(index - 1));
    nextBtn.addEventListener("click", () => show(index + 1));
    closeBtn.addEventListener("click", close);
    zoomInBtn.addEventListener("click", () => zoomAt(scale * STEP));
    zoomOutBtn.addEventListener("click", () => zoomAt(scale / STEP));
    resetBtn.addEventListener("click", resetZoom);

    // 이미지 바깥(어두운 부분)을 누르면 닫힘. 끌어서 옮긴 직후의 클릭은 무시
    box.addEventListener("click", e => {
      if (moved) { moved = false; return; }
      if (e.target === box || e.target === figure) close();
    });

    // 휠로 확대/축소 (마우스가 있는 곳을 중심으로)
    box.addEventListener("wheel", e => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015));
      zoomAt(scale * factor, e.clientX, e.clientY);
    }, { passive: false });

    // 더블클릭으로 확대 ↔ 처음 크기
    imgEl.addEventListener("dblclick", e => {
      e.preventDefault();
      toggleZoom(e.clientX, e.clientY);
    });

    // 끌기 · 두 손가락 확대
    imgEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  }

  /* ---------- 확대/이동 ---------- */
  function center() {
    const r = figure.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function clamp() {
    // 확대한 그림이 화면 밖으로 너무 멀리 빠져나가지 않게
    const w = imgEl.offsetWidth, h = imgEl.offsetHeight;
    const fr = figure.getBoundingClientRect();
    const limX = Math.max(0, (w * scale - fr.width) / 2);
    const limY = Math.max(0, (h * scale - fr.height) / 2);
    tx = Math.max(-limX, Math.min(limX, tx));
    ty = Math.max(-limY, Math.min(limY, ty));
    if (scale === 1) { tx = 0; ty = 0; }
  }

  function apply() {
    clamp();
    imgEl.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    box.classList.toggle("is-zoomed", scale > 1);
    zoomText.textContent = `${Math.round(scale * 100)}%`;
    zoomOutBtn.disabled = scale <= MIN;
    zoomInBtn.disabled = scale >= MAX;
    resetBtn.disabled = scale === 1;
  }

  // (px, py) 화면 위치를 기준으로 확대 — 그 자리에 있던 부분이 그대로 손가락/마우스 아래 남게
  function zoomAt(next, px, py) {
    next = Math.max(MIN, Math.min(MAX, next));
    if (Math.abs(next - 1) < 0.02) next = 1;
    const c = center();
    if (px === undefined) { px = c.x; py = c.y; }
    const k = next / scale;
    tx = (px - c.x) - k * (px - c.x - tx);
    ty = (py - c.y) - k * (py - c.y - ty);
    scale = next;
    apply();
  }

  function toggleZoom(px, py) {
    if (scale > 1) resetZoom();
    else zoomAt(DOUBLE, px, py);
  }

  function resetZoom() { scale = 1; tx = 0; ty = 0; apply(); }

  function onPointerDown(e) {
    if (!box || box.hidden) return;
    e.preventDefault();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (imgEl.setPointerCapture) { try { imgEl.setPointerCapture(e.pointerId); } catch (_) {} }
    moved = false;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchStart = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      dragStart = null;
    } else {
      dragStart = { x: e.clientX, y: e.clientY, tx, ty };
      // 휴대폰에서 두 번 탭하면 확대 ↔ 처음 크기
      if (e.pointerType === "touch") {
        const now = Date.now();
        if (now - lastTap < 300) { toggleZoom(e.clientX, e.clientY); lastTap = 0; dragStart = null; }
        else lastTap = now;
      }
    }
  }

  function onPointerMove(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinchStart && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(pinchStart.scale * dist / pinchStart.dist, pinchStart.mid.x, pinchStart.mid.y);
      moved = true;
    } else if (dragStart && scale > 1) {
      const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      tx = dragStart.tx + dx;
      ty = dragStart.ty + dy;
      apply();
    }
  }

  function onPointerUp(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStart = null;
    if (pointers.size === 1) {
      const [p] = [...pointers.values()];
      dragStart = { x: p.x, y: p.y, tx, ty };
    } else if (pointers.size === 0) {
      dragStart = null;
    }
  }

  /* ---------- 열기/닫기/넘기기 ---------- */
  function show(i) {
    if (!list.length) return;
    index = (i + list.length) % list.length;
    const src = list[index];
    resetZoom();
    imgEl.src = src.currentSrc || src.src;
    imgEl.alt = src.alt || "";
    countEl.textContent = list.length > 1 ? `${index + 1} / ${list.length}` : "";
    const multi = list.length > 1;
    prevBtn.hidden = !multi;
    nextBtn.hidden = !multi;
  }

  function open(target) {
    if (!box) build();
    list = [...document.querySelectorAll(SELECTOR)];
    opener = target;
    box.hidden = false;
    document.body.classList.add("fb-lock");
    show(list.indexOf(target));
    closeBtn.focus();
  }

  function close() {
    if (!box || box.hidden) return;
    box.hidden = true;
    resetZoom();
    pointers.clear();
    document.body.classList.remove("fb-lock");
    imgEl.removeAttribute("src");
    if (opener) opener.focus();
  }

  // 이미지 클릭 (이미지가 나중에 그려져도 되도록 문서 전체에서 받음)
  document.addEventListener("click", e => {
    const target = e.target.closest && e.target.closest(SELECTOR);
    if (target) open(target);
  });

  // 키보드: 창 전체에서 먼저 받아서, 열려 있는 동안 플립북 화살표 키가 같이 움직이지 않게 함
  window.addEventListener("keydown", e => {
    if (box && !box.hidden) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
      else if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomAt(scale * STEP); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomAt(scale / STEP); }
      else if (e.key === "0") { e.preventDefault(); resetZoom(); }
      else if (e.key === "Tab") {
        const items = [...box.querySelectorAll("button")].filter(b => !b.hidden && !b.disabled);
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      }
      e.stopPropagation();
      return;
    }
    // 이미지에 초점이 있을 때 Enter/Space로 열기
    const t = document.activeElement;
    if ((e.key === "Enter" || e.key === " ") && t && t.matches && t.matches(SELECTOR)) {
      e.preventDefault();
      open(t);
    }
  }, true);

  // 키보드로도 이미지에 갈 수 있게
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(SELECTOR).forEach(img => {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", `${img.alt} 크게 보기`);
    });
  });
})();
