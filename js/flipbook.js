/*
  그림책 플립북 뷰어
  - 양면 펼침 / 확대 보기(Esc로 닫기)
  - 페이지 넘기기: 화살표 버튼, 키보드 ← →, 책장 클릭(오른쪽 페이지 = 다음, 왼쪽 페이지 = 이전)
  - 페이지 바로가기: 가운데 쪽수 표시(PAGE 03 — 04 ▾)를 누르면 펼침면 목록이 열리고, 고르면 바로 그 쪽으로 이동
  - 사용: createFlipbook(컨테이너요소, { title, pages: [...], pageRatio: [3, 4] })
  - 이미지는 지금 펼친 쪽 근처만 먼저 불러오고, 나머지는 넘길 때마다 미리 불러옵니다.
    (48쪽짜리 그림책도 처음 열 때 이미지 48장을 한꺼번에 받지 않아요)

  [키보드 ← → 로 넘기기]
  켜져 있어요. 끄고 싶으면 아래 FLIPBOOK_KEYBOARD_ARROWS 값을 false로 바꾸세요.
*/
const FLIPBOOK_KEYBOARD_ARROWS = true;

function createFlipbook(root, config) {
  const title = config.title || "그림책";
  const ratio = config.pageRatio || [1, 1];
  const pages = [...config.pages];
  const realPageCount = pages.length;
  if (pages.length % 2 === 1) pages.push(null); // 홀수면 빈 페이지 추가

  // 한 장(leaf)은 앞면 + 뒷면 = 2페이지
  const leafCount = pages.length / 2;
  const PRELOAD_LEAVES = 2; // 지금 펼친 곳 앞뒤로 몇 장(leaf)을 미리 불러올지
  let current = 0; // 넘겨진 장의 수 (0 = 표지가 닫혀 있는 상태)
  let isBusy = false;

  function pageLabel(index) {
    if (index === 0) return "표지";
    if (index === realPageCount - 1) return "뒷표지";
    return `${index}쪽`;
  }

  // 이미지 주소는 data-src에 넣어 두고, 필요할 때 src로 옮겨서 불러옵니다.
  const faceHTML = (src, index, side) => src
    ? `<div class="fb-face fb-${side}"><img data-src="${src}" alt="${title} ${pageLabel(index)}" draggable="false" decoding="async"></div>`
    : `<div class="fb-face fb-${side} fb-blank" aria-hidden="true"></div>`;

  const leavesHTML = Array.from({ length: leafCount }, (_, i) => `
    <div class="fb-leaf" data-index="${i}">
      ${faceHTML(pages[i * 2], i * 2, "front")}
      ${faceHTML(pages[i * 2 + 1], i * 2 + 1, "back")}
    </div>`).join("");

  root.classList.add("flipbook");
  root.innerHTML = `
    <button class="fb-close" type="button" aria-label="확대 보기 닫기">CLOSE ✕</button>
    <div class="fb-stage">
      <div class="fb-book" role="group" aria-label="${title} 그림책">
        <div class="fb-shift">${leavesHTML}</div>
      </div>
    </div>
    <div class="fb-controls">
      <button class="fb-btn fb-prev" type="button" aria-label="이전 페이지">←</button>
      <button class="fb-indicator" type="button" aria-haspopup="dialog" aria-expanded="false" title="페이지 바로가기"><span class="fb-indicator-text" aria-live="polite"></span> <span class="fb-indicator-caret" aria-hidden="true">▾</span></button>
      <button class="fb-btn fb-next" type="button" aria-label="다음 페이지">→</button>
      <button class="fb-btn fb-zoom" type="button" aria-label="크게 보기" aria-pressed="false">
        <span class="fb-zoom-label">ZOOM ⤢</span>
      </button>
    </div>
    <div class="fb-jump" role="dialog" aria-label="${title} 페이지 바로가기" hidden>
      <div class="fb-jump-head">
        <span>GO TO PAGE</span>
        <button class="fb-jump-close" type="button" aria-label="페이지 바로가기 닫기">CLOSE ✕</button>
      </div>
      <div class="fb-jump-grid"></div>
    </div>
  `;

  const book = root.querySelector(".fb-book");
  const shift = root.querySelector(".fb-shift");
  const stage = root.querySelector(".fb-stage");
  const leaves = [...root.querySelectorAll(".fb-leaf")];
  const prevBtn = root.querySelector(".fb-prev");
  const nextBtn = root.querySelector(".fb-next");
  const zoomBtn = root.querySelector(".fb-zoom");
  const zoomLabel = root.querySelector(".fb-zoom-label");
  const closeBtn = root.querySelector(".fb-close");
  const indicator = root.querySelector(".fb-indicator");
  const indicatorText = root.querySelector(".fb-indicator-text");
  const jumpPanel = root.querySelector(".fb-jump");
  const jumpGrid = root.querySelector(".fb-jump-grid");
  const jumpClose = root.querySelector(".fb-jump-close");

  // 책 전체 비율: 페이지 2장 가로 / 세로
  root.style.setProperty("--book-ar", (ratio[0] * 2) / ratio[1]);
  book.style.aspectRatio = `${ratio[0] * 2} / ${ratio[1]}`;

  /* 이미지 불러오기 */
  function loadLeaf(i) {
    const leaf = leaves[i];
    if (!leaf || leaf.dataset.loaded) return;
    leaf.dataset.loaded = "true";
    leaf.querySelectorAll("img[data-src]").forEach(img => {
      img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
      img.src = img.dataset.src;
      img.removeAttribute("data-src");
    });
  }

  function loadAround() {
    // 펼쳐진 양면은 leaf[current - 1]의 뒷면과 leaf[current]의 앞면
    for (let i = current - 1 - PRELOAD_LEAVES; i <= current + PRELOAD_LEAVES; i++) {
      if (i >= 0 && i < leafCount) loadLeaf(i);
    }
  }

  function zIndexFor(i) {
    // 넘겨진 장은 오른쪽 아래부터 쌓이고, 안 넘겨진 장은 위에서부터 쌓인다
    return i < current ? i + 1 : leafCount - i;
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  function spreadLabel(k) {
    if (k === 0) return "COVER";
    if (k === leafCount) return "THE END";
    return `PAGE ${pad(k * 2 - 1)} — ${pad(k * 2)}`;
  }

  function render() {
    leaves.forEach((leaf, i) => {
      leaf.classList.toggle("is-flipped", i < current);
      if (!isBusy) leaf.style.zIndex = zIndexFor(i);
    });

    // 표지가 닫혀 있을 땐 오른쪽, 뒷표지가 닫혀 있을 땐 왼쪽으로 책을 이동해 가운데 맞춤
    const offset = current === 0 ? -25 : current === leafCount ? 25 : 0;
    shift.style.transform = `translateX(${offset}%)`;

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === leafCount;

    indicatorText.textContent = spreadLabel(current);
    jumpGrid.querySelectorAll(".fb-jump-item").forEach(btn => {
      const on = Number(btn.dataset.spread) === current;
      btn.classList.toggle("is-current", on);
      if (on) btn.setAttribute("aria-current", "true"); else btn.removeAttribute("aria-current");
    });

    loadAround();
  }

  function flip(direction) {
    if (isBusy) return;
    const target = direction === "next" ? current : current - 1;
    if (target < 0 || target >= leafCount) return;

    const leaf = leaves[target];
    const hadFocus = document.activeElement;
    isBusy = true;
    leaf.style.zIndex = leafCount + 2; // 넘어가는 동안 가장 위에 보이게

    current += direction === "next" ? 1 : -1;
    render();

    // 첫 장/마지막 장에서 버튼이 비활성화되면 포커스가 사라지지 않도록 반대쪽 버튼으로 옮김
    if (hadFocus && hadFocus.disabled) {
      (direction === "next" ? prevBtn : nextBtn).focus();
    }

    let finished = false;
    let timer = null;
    function handler(e) {
      if (e.target !== leaf || e.propertyName !== "transform") return;
      done();
    }
    function done() {
      if (finished) return;
      finished = true;
      isBusy = false;
      clearTimeout(timer);
      leaf.removeEventListener("transitionend", handler);
      leaves.forEach((l, i) => { l.style.zIndex = zIndexFor(i); });
    }
    leaf.addEventListener("transitionend", handler);
    timer = setTimeout(done, 1100); // transitionend가 안 오는 경우를 대비한 안전장치
  }

  /* 원하는 펼침면으로 바로 이동 (여러 장을 한꺼번에 넘기는 애니메이션 없이 바로 바뀜) */
  function goTo(k) {
    k = Math.max(0, Math.min(leafCount, k));
    if (k === current) return;
    isBusy = false;
    root.classList.add("fb-instant");
    current = k;
    render();
    void root.offsetWidth; // 바뀐 위치를 먼저 그린 뒤 애니메이션을 다시 켬
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("fb-instant")));
  }

  /* 페이지 바로가기 목록 */
  function buildJumpGrid() {
    if (jumpGrid.childElementCount) return;
    const thumb = idx => {
      const src = pages[idx];
      return src
        ? `<img src="${src}" alt="" loading="lazy" decoding="async" draggable="false">`
        : `<i class="fb-jump-blank"></i>`;
    };
    let html = "";
    for (let k = 0; k <= leafCount; k++) {
      const left = k === 0 ? `<i class="fb-jump-empty"></i>` : thumb(k * 2 - 1);
      const right = k === leafCount ? `<i class="fb-jump-empty"></i>` : thumb(k * 2);
      html += `<button class="fb-jump-item" type="button" data-spread="${k}">
          <span class="fb-jump-pages" style="aspect-ratio:${ratio[0] * 2} / ${ratio[1]}">${left}${right}</span>
          <span class="fb-jump-label">${spreadLabel(k)}</span>
        </button>`;
    }
    jumpGrid.innerHTML = html;
    render();
  }

  function isJumpOpen() { return !jumpPanel.hidden; }

  function openJump() {
    buildJumpGrid();
    jumpPanel.hidden = false;
    indicator.setAttribute("aria-expanded", "true");
    const cur = jumpGrid.querySelector(".fb-jump-item.is-current") || jumpGrid.querySelector(".fb-jump-item");
    if (cur) {
      cur.focus({ preventScroll: true });
      if (cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
    }
  }

  function closeJump(returnFocus = true) {
    if (!isJumpOpen()) return;
    jumpPanel.hidden = true;
    indicator.setAttribute("aria-expanded", "false");
    if (returnFocus) indicator.focus();
  }

  /* 확대 보기 */
  function focusables() {
    return [closeBtn, prevBtn, indicator, nextBtn, zoomBtn].filter(el => !el.disabled);
  }

  function onKeydown(e) {
    const zoomed = root.classList.contains("is-zoom");
    // 페이지 바로가기 목록이 열려 있을 때: Esc는 목록만 닫고, Tab은 목록 안에서만, 화살표 키는 책장을 넘기지 않음
    if (isJumpOpen()) {
      if (e.key === "Escape") { e.preventDefault(); closeJump(); return; }
      if (e.key === "Tab") {
        const items = [jumpClose, ...jumpGrid.querySelectorAll(".fb-jump-item")];
        const first = items[0], last = items[items.length - 1];
        if (!jumpPanel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") return;
    }
    if (e.key === "Escape" && zoomed) {
      toggleZoom(false);
      return;
    }
    // 확대 상태에서는 Tab 포커스가 플립북 밖(가려진 페이지)으로 나가지 않게 함
    if (e.key === "Tab" && zoomed) {
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!root.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (FLIPBOOK_KEYBOARD_ARROWS && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      // 입력창이나 영상 조작 중일 때는 무시
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (/INPUT|TEXTAREA|SELECT|VIDEO/.test(tag)) return;
      // 확대 상태이거나, 플립북이 화면에 보이고 있을 때만 동작
      const rect = root.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight;
      if (!zoomed && !visible) return;
      e.preventDefault();
      flip(e.key === "ArrowRight" ? "next" : "prev");
    }
  }

  function toggleZoom(force) {
    const open = typeof force === "boolean" ? force : !root.classList.contains("is-zoom");
    if (open === root.classList.contains("is-zoom")) return;
    closeJump(false);

    if (open) {
      root.parentElement.style.minHeight = `${root.offsetHeight}px`; // 레이아웃 튐 방지
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-label", `${title} 크게 보기`);
    } else {
      root.parentElement.style.minHeight = "";
      root.removeAttribute("role");
      root.removeAttribute("aria-modal");
      root.removeAttribute("aria-label");
    }
    root.classList.toggle("is-zoom", open);
    document.body.classList.toggle("fb-lock", open);
    zoomBtn.setAttribute("aria-pressed", String(open));
    zoomBtn.setAttribute("aria-label", open ? "원래 크기로 보기" : "크게 보기");
    zoomLabel.textContent = open ? "EXIT ⤡" : "ZOOM ⤢";

    if (open) closeBtn.focus();
    else zoomBtn.focus();
  }

  document.addEventListener("keydown", onKeydown);
  prevBtn.addEventListener("click", () => flip("prev"));
  nextBtn.addEventListener("click", () => flip("next"));
  zoomBtn.addEventListener("click", () => toggleZoom());
  closeBtn.addEventListener("click", () => toggleZoom(false));
  indicator.addEventListener("click", () => (isJumpOpen() ? closeJump() : openJump()));
  jumpClose.addEventListener("click", () => closeJump());
  jumpGrid.addEventListener("click", e => {
    const item = e.target.closest(".fb-jump-item");
    if (!item) return;
    goTo(Number(item.dataset.spread));
    closeJump();
  });
  root.addEventListener("click", e => {
    // 책장을 누르면 넘어감: 넘겨진 장(왼쪽 페이지)은 이전, 아직 안 넘긴 장(오른쪽 페이지)은 다음
    const leaf = e.target.closest(".fb-leaf");
    if (leaf && root.contains(leaf)) {
      flip(leaf.classList.contains("is-flipped") ? "prev" : "next");
      return;
    }
    // 확대 상태에서 책 바깥 어두운 영역을 누르면 닫힘
    if (root.classList.contains("is-zoom") && (e.target === root || e.target === stage)) toggleZoom(false);
  });

  render();
  return { next: () => flip("next"), prev: () => flip("prev"), zoom: toggleZoom, goTo };
}
