document.addEventListener("DOMContentLoaded", () => {
  const gallery = document.getElementById("gallery");
  if (!gallery) return;

  const searchInput = document.getElementById("search-input");
  const sortSelect = document.getElementById("sort-select");
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const count = document.getElementById("work-count");
  const emptyMessage = document.getElementById("empty-message");

  let activeCategory = "all";
  let searchTerm = "";

  function renderProjects() {
    let visibleProjects = projects.filter(project => {
      const matchesCategory = activeCategory === "all" || project.category === activeCategory;
      const searchable = `${project.title} ${project.categoryLabel} ${project.description} ${project.year}`.toLowerCase();
      const matchesSearch = searchable.includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    const sortType = sortSelect.value;
    if (sortType === "latest") visibleProjects.sort((a, b) => b.year - a.year);
    if (sortType === "oldest") visibleProjects.sort((a, b) => a.year - b.year);
    if (sortType === "az") visibleProjects.sort((a, b) => a.title.localeCompare(b.title));

    gallery.innerHTML = visibleProjects.map(project => `
      <article class="project-card">
        <a class="card-link" href="project.html?id=${encodeURIComponent(project.id)}" aria-label="${project.title} 상세 보기">
          <div class="card-image-wrap">
            <img src="${project.thumbnail}" alt="${project.title} 썸네일" loading="lazy">
          </div>
          <div class="card-meta">
            <h3 class="card-title">${project.title}</h3>
            <span class="card-year">${project.year}</span>
          </div>
          <p class="card-category">${project.categoryLabel}</p>
        </a>
      </article>
    `).join("");

    count.textContent = `${String(visibleProjects.length).padStart(2, "0")} PROJECTS`;
    emptyMessage.hidden = visibleProjects.length !== 0;
  }

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      filterButtons.forEach(item => item.classList.toggle("active", item === button));
      renderProjects();
    });
  });

  searchInput.addEventListener("input", event => {
    searchTerm = event.target.value.trim();
    renderProjects();
  });

  sortSelect.addEventListener("change", renderProjects);
  renderProjects();
});
