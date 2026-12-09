PLAYFUL PORTFOLIO STARTER
=========================

1. 압축을 풀고 index.html을 브라우저에서 열어 확인하세요.
2. 작품 데이터는 js/projects.js에서 수정합니다.
3. 이미지 파일은 images 폴더에 넣고 해당 경로를 projects.js에 입력합니다.
4. 프로필은 about.html의 문구와 images/profile-placeholder.svg 경로를 수정하세요.
5. 이메일, 이름, 연도 등 YOUR NAME / hello@example.com 문구를 본인 정보로 바꾸세요.

파일 구조
- index.html          메인 갤러리
- about.html          프로필 페이지
- project.html        작품 상세 템플릿 (id 쿼리로 작품 구분)
- css/style.css      공통 스타일 및 반응형 레이아웃
- js/projects.js     작품 데이터
- js/main.js         필터, 검색, 정렬, 갤러리 렌더링
- js/detail.js       작품 상세 화면 렌더링
- js/flipbook.js     그림책 플립북 뷰어 (양면 펼침, 화살표 이동, 확대 보기)
- images/            썸네일, 상세 이미지, 프로필 이미지
- images/book/       그림책 페이지 이미지 (현재는 임시 이미지)

카테고리 값
illustration / book / motion / graphic

작품을 추가하려면 js/projects.js의 projects 배열에 객체를 추가하세요.
각 프로젝트의 id는 중복되지 않게 작성해야 합니다.
상세 이미지가 한 장뿐이어도 galleryImages 배열에 넣으면 됩니다.
영상은 추후 상세 페이지에 video 요소를 추가해 연결할 수 있습니다.

그림책 플립북 사용법
category가 "book"인 작품에 flipbook 항목을 추가하면 상세 페이지에 플립북이 나타납니다.
flipbook이 없는 작품, 그림책이 아닌 작품은 기존 상세 페이지 디자인이 그대로 유지됩니다.

  flipbook: {
    pageRatio: [3, 4],            // 한 페이지의 가로:세로 비율 (실제 원고 비율과 맞추세요)
    pages: [ "표지", "1쪽", "2쪽", ..., "뒷표지" ]  // 이미지 경로를 순서대로
  }

- 첫 이미지는 표지, 마지막 이미지는 뒷표지로 보입니다.
- 페이지 수가 홀수이면 마지막에 빈 페이지가 자동으로 붙습니다.
- 페이지 이동은 하단 화살표 버튼으로만 가능합니다. ZOOM 버튼으로 크게 보고, Esc 또는 CLOSE로 닫습니다.

주의
이 버전은 정적 HTML/CSS/JS로 동작합니다. 서버나 데이터베이스 없이 브라우저에서 실행할 수 있습니다.
