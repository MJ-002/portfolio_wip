document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("project-content");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const projectId = params.get("id");
  const project = projects.find(item => item.id === projectId);

  if (!project) {
    document.title = "PROJECT NOT FOUND — MINJU";
    container.innerHTML = `
      <div class="not-found">
        <p class="eyebrow">OOPS!</p>
        <h1>Project not found.</h1>
        <p>요청한 작품을 찾을 수 없어요.</p>
        <a class="back-link" href="index.html">← 모든 작품 보기</a>
      </div>`;
    return;
  }

  document.title = `${project.title} — MINJU`;

  const galleryImages = (project.galleryImages || []).map(src =>
    `<img src="${src}" alt="${project.title} 상세 이미지" loading="lazy">`
  ).join("");

  const videoHTML = (project.videos || []).map(src => `
  <video controls playsinline preload="metadata">
    <source src="${src}" type="video/mp4">
    브라우저에서 영상을 재생할 수 없습니다.
  </video>
`).join("");

  // 그림책(book) 작품 중 flipbook 데이터가 있으면 플립북, 아니면 기존 상세 디자인 그대로
  const hasFlipbook = project.flipbook
    && Array.isArray(project.flipbook.pages)
    && project.flipbook.pages.length >= 2
    && typeof createFlipbook === "function";

    const visualHTML = hasFlipbook
      ? `<section class="detail-flipbook" aria-label="${project.title} 그림책 보기">
           <div class="flipbook-mount" id="flipbook-mount"></div>
         </section>
         <div class="detail-videos">${videoHTML}</div>
         <div class="detail-gallery">${galleryImages}</div>`
      : `<img class="detail-hero-image" src="${project.hero}" alt="${project.title} 대표 이미지">
         <div class="detail-videos">${videoHTML}</div>
         <div class="detail-gallery">${galleryImages}</div>`;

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
      <span class="eyebrow">THANK YOU FOR WATCHING</span>
      <a href="index.html">MORE WORKS ↗</a>
    </div>
  `;

  if (hasFlipbook) {
    createFlipbook(document.getElementById("flipbook-mount"), {
      title: project.title,
      pages: project.flipbook.pages,
      pageRatio: project.flipbook.pageRatio
    });
  }
});
