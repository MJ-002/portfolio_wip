document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("project-content");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const projectId = params.get("id");
  // 지금 id 또는 예전 id(oldIds)로 작품 찾기 — 예전 주소로 들어와도 열립니다
  const project = projects.find(item =>
    item.id === projectId || (item.oldIds || []).includes(projectId)
  );

  if (!project) {
    document.title = "PROJECT NOT FOUND — MINJU";
    container.innerHTML = `
      <div class="not-found">
        <p class="eyebrow">OOPS!</p>
        <h1>Project not found.</h1>
        <p>요청한 작품을 찾을 수 없어요.</p>
        <a class="back-link" href="index.html#works">← 모든 작품 보기</a>
      </div>`;
    return;
  }

  // 예전 id로 들어왔으면 주소창을 새 id로 바꿔 둠 (새로고침/공유 시 깔끔한 주소)
  if (project.id !== projectId && window.history.replaceState) {
    window.history.replaceState(null, "", `project.html?id=${encodeURIComponent(project.id)}`);
  }

  document.title = `${project.title} — MINJU`;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription && project.description) metaDescription.setAttribute("content", project.description);

  const galleryList = project.galleryImages || [];
  const galleryImages = galleryList.map((src, i) =>
    `<img src="${src}" alt="${project.title} 상세 이미지 ${i + 1}" loading="lazy" decoding="async">`
  ).join("");

  const videoList = project.videos || [];
  const videoHTML = videoList.map((src, i) => `
    <video controls playsinline preload="metadata" aria-label="${project.title} 영상${videoList.length > 1 ? " " + (i + 1) : ""}">
      <source src="${src}" type="video/mp4">
      브라우저에서 영상을 재생할 수 없습니다.
    </video>
  `).join("");

  // 비어 있는 영역은 아예 만들지 않음 (빈 여백이 생기지 않게)
  const videosBlock = videoHTML ? `<div class="detail-videos">${videoHTML}</div>` : "";
  const galleryBlock = galleryImages ? `<div class="detail-gallery">${galleryImages}</div>` : "";

  // 대표 이미지 없이 바로 보여 줌: 플립북 → 영상 → 이미지 (분야와 상관없이 flipbook이 있으면 플립북)
  const hasFlipbook = project.flipbook
    && Array.isArray(project.flipbook.pages)
    && project.flipbook.pages.length >= 2
    && typeof createFlipbook === "function";

  const flipbookBlock = hasFlipbook
    ? `<section class="detail-flipbook" aria-label="${project.title} 책 넘겨 보기">
         <div class="flipbook-mount" id="flipbook-mount"></div>
       </section>`
    : "";

  const visualHTML = `<div class="detail-media">
       ${flipbookBlock}
       ${videosBlock}
       ${galleryBlock}
     </div>`;

  // 다음 작품 (목록 순서대로, 마지막 작품 다음은 첫 작품)
  const index = projects.indexOf(project);
  const nextProject = projects[(index + 1) % projects.length];
  const nextLink = nextProject && nextProject !== project
    ? `<a class="detail-next-project" href="project.html?id=${encodeURIComponent(nextProject.id)}">
         <span>NEXT PROJECT</span>${nextProject.title} →
       </a>`
    : "";

  container.innerHTML = `
    <div class="detail-heading">
      <div>
        <p class="eyebrow">${project.categoryLabel} / ${project.type}</p>
        <h1>${project.title}</h1>
      </div>
      <span class="detail-year">${project.year}</span>
    </div>

    <div class="detail-intro">
      <p class="detail-description">${project.description}</p>
      <div class="detail-info">
        <div><span>PROJECT TYPE</span><strong>${project.type}</strong></div>
        <div><span>YEAR</span><strong>${project.year}</strong></div>
        <div><span>ROLE</span><strong>${project.role}</strong></div>
        <div><span>TOOLS</span><strong>${project.tools}</strong></div>
      </div>
    </div>

    ${visualHTML}

    <div class="detail-next">
      <div>
        <span class="eyebrow">THANK YOU FOR WATCHING</span>
        <a class="detail-more" href="index.html#works">MORE WORKS ↗</a>
      </div>
      ${nextLink}
    </div>
  `;

  // 영상이 스크롤로 화면 밖으로 완전히 나가면 자동으로 일시정지 (다시 들어와도 저절로 재생하지는 않음)
  const videos = [...container.querySelectorAll(".detail-videos video")];
  if (videos.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
      });
    }, { threshold: 0 });
    videos.forEach(video => observer.observe(video));
  }

  if (hasFlipbook) {
    createFlipbook(document.getElementById("flipbook-mount"), {
      title: project.title,
      pages: project.flipbook.pages,
      pageRatio: project.flipbook.pageRatio
    });
  }
});
