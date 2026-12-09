/*
  그림책 플립북 뷰어
  - 양면 펼침 / 화살표 버튼으로만 페이지 이동 / 확대 보기(Esc로 닫기)
  - 사용: createFlipbook(컨테이너요소, { title, pages: [...], pageRatio: [3, 4] })
*/
function createFlipbook(root, config) {
  const title = config.title || "그림책";
  const ratio = config.pageRatio || [1, 1];
  const pages = [...config.pages];
  if (pages.length % 2 === 1) pages.push(null); // 홀수면 빈 페이지 추가

  // 한 장(leaf)은 앞면 + 뒷면 = 2페이지
  const leafCount = pages.length / 2;
  let current = 0; // 넘겨진 장의 수 (0 = 표지가 닫혀 있는 상태)
  let isBusy = false;

  const faceHTML = (src, index, side) => src
    ? `<div class="fb-face fb-${side}"><img src="${src}" alt="${title} ${index === 0 ? "표지" : index + "쪽"}" draggable="false"></div>`
    : `<div class="fb-face fb-${side} fb-blank"></div>`;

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
      <span class="fb-indicator" aria-live="polite"></span>
      <button class="fb-btn fb-next" type="button" aria-label="다음 페이지">→</button>
      <button class="fb-btn fb-zoom" type="button" aria-label="크게 보기" aria-pressed="false">
        <span class="fb-zoom-label">ZOOM ⤢</span>
      </button>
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

  // 책 전체 비율: 페이지 2장 가로 / 세로
  root.style.setProperty("--book-ar", (ratio[0] * 2) / ratio[1]);
  book.style.aspectRatio = `${ratio[0] * 2} / ${ratio[1]}`;

  function zIndexFor(i) {
    // 넘겨진 장은 오른쪽 아래부터 쌓이고, 안 넘겨진 장은 위에서부터 쌓인다
    return i < current ? i + 1 : leafCount - i;
  }

  function pad(n) { return String(n).padStart(2, "0"); }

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

    if (current === 0) indicator.textContent = "COVER";
    else if (current === leafCount) indicator.textContent = "THE END";
    else indicator.textContent = `PAGE ${pad(current * 2 - 1)} — ${pad(current * 2)}`;
  }

  function flip(direction) {
    if (isBusy) return;
    const target = direction === "next" ? current : current - 1;
    if (target < 0 || target >= leafCount) return;

    const leaf = leaves[target];
    isBusy = true;
    leaf.style.zIndex = leafCount + 2; // 넘어가는 동안 가장 위에 보이게

    current += direction === "next" ? 1 : -1;
    render();

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      isBusy = false;
      leaves.forEach((l, i) => { l.style.zIndex = zIndexFor(i); });
    };
    leaf.addEventListener("transitionend", function handler(e) {
      if (e.target !== leaf || e.propertyName !== "transform") return;
      leaf.removeEventListener("transitionend", handler);
      done();
    });
    setTimeout(done, 1100); // transitionend가 안 오는 경우를 대비한 안전장치
  }

  /* 확대 보기 */
  function onKeydown(e) {
    if (e.key === "Escape") toggleZoom(false);
  }

  function toggleZoom(force) {
    const open = typeof force === "boolean" ? force : !root.classList.contains("is-zoom");
    if (open === root.classList.contains("is-zoom")) return;

    if (open) {
      root.parentElement.style.minHeight = `${root.offsetHeight}px`; // 레이아웃 튐 방지
    } else {
      root.parentElement.style.minHeight = "";
    }
    root.classList.toggle("is-zoom", open);
    document.body.classList.toggle("fb-lock", open);
    zoomBtn.setAttribute("aria-pressed", String(open));
    zoomBtn.setAttribute("aria-label", open ? "원래 크기로 보기" : "크게 보기");
    zoomLabel.textContent = open ? "EXIT ⤡" : "ZOOM ⤢";

    if (open) {
      document.addEventListener("keydown", onKeydown);
      closeBtn.focus();
    } else {
      document.removeEventListener("keydown", onKeydown);
      zoomBtn.focus();
    }
  }

  prevBtn.addEventListener("click", () => flip("prev"));
  nextBtn.addEventListener("click", () => flip("next"));
  zoomBtn.addEventListener("click", () => toggleZoom());
  closeBtn.addEventListener("click", () => toggleZoom(false));
  // 확대 상태에서 책 바깥 어두운 영역을 누르면 닫힘
  root.addEventListener("click", e => {
    if (root.classList.contains("is-zoom") && (e.target === root || e.target === stage)) toggleZoom(false);
  });

  render();
  return { next: () => flip("next"), prev: () => flip("prev"), zoom: toggleZoom };
}
