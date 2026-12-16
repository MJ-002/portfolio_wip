/* 부드러운 스크롤
   1) 마우스 휠·트랙패드: 한 번에 툭 내려가지 않고 미끄러지듯 따라 내려감
      - 휴대폰·태블릿 손가락 스크롤은 원래대로 둠
      - 안쪽에서 따로 스크롤되는 곳(플립북 페이지 목록 등), 확대 화면, Ctrl+휠(확대/축소)은 건드리지 않음
      - 세기를 바꾸려면 아래 EASE 값을 바꾸세요 (작을수록 더 미끄러짐, 0.06~0.2)
   2) 다른 페이지에서 #works 같은 주소로 들어오면 맨 위에서 그 위치까지 부드럽게 내려감
   3) 기기에서 '동작 줄이기'를 켜 두었으면 모두 원래대로 */
(function () {
  const EASE = 0.1;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  /* ---------- 1) 휠 스크롤 ---------- */
  let target = window.scrollY;
  let currentY = window.scrollY;
  let running = false;

  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
  const setScroll = y => {
    try { window.scrollTo({ top: y, behavior: "instant" }); }
    catch (_) { window.scrollTo(0, y); }
  };

  function step() {
    currentY += (target - currentY) * EASE;
    if (Math.abs(target - currentY) < 0.5) currentY = target;
    setScroll(currentY);
    if (currentY !== target) requestAnimationFrame(step);
    else { running = false; document.documentElement.style.scrollBehavior = ""; }
  }

  // 휠 대상 안에 스스로 스크롤할 수 있는 상자가 있으면 그쪽에 맡김
  function innerScrollable(el, dy) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      const st = getComputedStyle(el);
      if (!/(auto|scroll)/.test(st.overflowY) || el.scrollHeight <= el.clientHeight) continue;
      if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (dy < 0 && el.scrollTop > 0) return true;
    }
    return false;
  }

  window.addEventListener("wheel", e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
    if (document.body.classList.contains("fb-lock")) return; // 확대 화면이 열려 있음
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;    // 가로 스크롤은 원래대로
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 40;                          // 줄 단위
    else if (e.deltaMode === 2) dy *= window.innerHeight;     // 페이지 단위
    if (innerScrollable(e.target, dy)) return;
    e.preventDefault();
    if (!running) { target = currentY = window.scrollY; }
    target = Math.max(0, Math.min(maxScroll(), target + dy));
    if (!running) {
      running = true;
      document.documentElement.style.scrollBehavior = "auto"; // css의 smooth와 겹치지 않게 잠시 끔
      requestAnimationFrame(step);
    }
  }, { passive: false });

  // 키보드, 스크롤바, 링크 이동 등 다른 방법으로 움직였을 때 위치를 맞춰 둠
  window.addEventListener("scroll", () => {
    if (!running) target = currentY = window.scrollY;
  }, { passive: true });

  /* ---------- 2) 다른 페이지에서 #주소로 들어올 때 ---------- */
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  setScroll(0);
  document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById(id);
    if (!el || !el.scrollIntoView) return;
    setScroll(0);
    setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  });
})();
