/*
  작품 데이터 편집 안내
  - category는 illustration / book / motion / graphic 중 하나를 사용하세요.
  - image 경로는 images 폴더에 넣은 파일명으로 바꾸세요.
  - galleryImages에는 상세 페이지에 추가로 보여줄 이미지 경로를 입력하세요.
*/
const projects = [
  {
    id: "through-the-dark-night",
    title: "Through the Dark Night",
    category: "book",
    categoryLabel: "PICTURE BOOK",
    year: 2026,
    thumbnail: "images/project-placeholder-1.svg",
    hero: "images/project-placeholder-1.svg",
    galleryImages: ["images/project-placeholder-2.svg", "images/project-placeholder-3.svg"],
    description: "어두운 밤 숲속에서 길을 잃은 소녀가 세 명의 친구를 만나며 두려움을 이겨내는 과정을 담은 그림책 프로젝트입니다. 타인에게 받은 위로가 스스로를 지키는 힘으로 이어지는 이야기를 그렸습니다.",
    role: "기획 · 일러스트 · 편집",
    tools: "Procreate · Photoshop · InDesign",
    type: "Personal Project"
  },
  {
    id: "morak",
    title: "MORAK",
    category: "graphic",
    categoryLabel: "BRANDING",
    year: 2026,
    thumbnail: "images/project-placeholder-2.svg",
    hero: "images/project-placeholder-2.svg",
    galleryImages: ["images/project-placeholder-1.svg", "images/project-placeholder-3.svg"],
    description: "억눌려 있던 감정이 모락모락 피어오를 수 있도록 돕는 감정 기록 서비스의 브랜딩 프로젝트입니다. 따뜻한 불씨를 모티프로 브랜드 아이덴티티와 캐릭터, 다양한 응용물을 디자인했습니다.",
    role: "브랜드 기획 · 아이덴티티 · 캐릭터",
    tools: "Illustrator · Photoshop · Figma",
    type: "Branding Project"
  },
  {
    id: "moving-image-study",
    title: "Moving Image Study",
    category: "motion",
    categoryLabel: "MOTION",
    year: 2025,
    thumbnail: "images/project-placeholder-3.svg",
    hero: "images/project-placeholder-3.svg",
    galleryImages: ["images/project-placeholder-1.svg"],
    description: "형태와 리듬, 타이포그래피의 움직임을 탐구한 모션그래픽 실험 프로젝트입니다. 시간에 따라 변화하는 시각 요소의 인상을 연구했습니다.",
    role: "모션 디자인 · 영상 편집",
    tools: "After Effects · Premiere Pro",
    type: "Motion Experiment"
  },
  {
    id: "character-playground",
    title: "Character Playground",
    category: "illustration",
    categoryLabel: "ILLUSTRATION",
    year: 2025,
    thumbnail: "images/project-placeholder-2.svg",
    hero: "images/project-placeholder-2.svg",
    galleryImages: ["images/project-placeholder-3.svg"],
    description: "성격과 이야기를 가진 캐릭터를 만들고 표정과 동작, 색을 통해 캐릭터의 세계관을 확장한 일러스트레이션 프로젝트입니다.",
    role: "캐릭터 디자인 · 일러스트",
    tools: "Procreate · Illustrator",
    type: "Character Design"
  },
  {
    id: "visual-experiment",
    title: "Visual Experiment",
    category: "graphic",
    categoryLabel: "GRAPHIC",
    year: 2024,
    thumbnail: "images/project-placeholder-1.svg",
    hero: "images/project-placeholder-1.svg",
    galleryImages: ["images/project-placeholder-2.svg"],
    description: "색과 형태, 글자의 조합을 실험하며 시각 언어의 가능성을 탐색한 그래픽 디자인 작업입니다.",
    role: "그래픽 디자인",
    tools: "Illustrator · Photoshop",
    type: "Graphic Design"
  },
  {
    id: "little-stories",
    title: "Little Stories",
    category: "book",
    categoryLabel: "PICTURE BOOK",
    year: 2024,
    thumbnail: "images/project-placeholder-3.svg",
    hero: "images/project-placeholder-3.svg",
    galleryImages: ["images/project-placeholder-1.svg", "images/project-placeholder-2.svg"],
    description: "짧은 장면과 이미지의 연결을 통해 작은 이야기를 전달하는 책 작업입니다. 페이지의 흐름과 이미지의 호흡을 중심으로 구성했습니다.",
    role: "스토리 · 일러스트 · 편집",
    tools: "Procreate · InDesign",
    type: "Book Project"
  }
];
