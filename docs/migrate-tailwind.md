# Plan: Tailwind CSS 마이그레이션

## Context
현재 프로젝트는 CSS 모듈(Dashboard.module.css)과 index.css로 스타일링되어 있음.
이를 Tailwind CSS 유틸리티 클래스 방식으로 전환.

## 영향 파일
- `frontend/package.json` — tailwindcss, postcss, autoprefixer devDependency 추가
- `frontend/tailwind.config.js` — 신규 생성
- `frontend/postcss.config.js` — 신규 생성
- `frontend/src/index.css` — Tailwind 지시어로 교체
- `frontend/src/components/dashboard/Dashboard.jsx` — 클래스명 Tailwind로 변환
- `frontend/src/components/dashboard/Dashboard.module.css` — 삭제

---

## 단계별 작업

### 1. Tailwind 설치
```bash
cd frontend && npm install -D tailwindcss postcss autoprefixer
```

### 2. 설정 파일 생성

**tailwind.config.js**
```js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: [],
}
```

**postcss.config.js**
```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### 3. index.css 교체
기존 스타일 제거 후 Tailwind 지시어만 유지:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 4. Dashboard.jsx 클래스 변환 매핑

| 기존 CSS 클래스 | Tailwind 클래스 |
|---|---|
| `dashboard` | `p-5 bg-gray-100 min-h-screen` |
| `dashboard connecting` | `flex items-center justify-center h-screen text-lg text-gray-500` |
| `dashboard-header` | `flex justify-between items-center mb-7 bg-white p-5 rounded-lg shadow` |
| h1 | `text-2xl font-bold text-gray-800` |
| `status-indicator connected` | `px-4 py-2 rounded-full text-sm font-bold bg-green-100 text-green-800` |
| `stats-section` | `grid gap-4 mb-7` + style로 auto-fit |
| `stat-card` | `bg-white p-5 rounded-lg shadow text-center` |
| `stat-card error` | `bg-white p-5 rounded-lg shadow text-center bg-red-50` |
| `stat-label` | `block text-xs text-gray-500 uppercase tracking-wider mb-2` |
| `stat-value` | `block text-4xl font-bold text-gray-800` |
| error의 `stat-value` | `block text-4xl font-bold text-red-700` |
| `chart-section` | `grid gap-5 mb-7` + style로 auto-fit |
| `chart-container` | `bg-white p-5 rounded-lg shadow` |
| `stages-section` | `bg-white p-5 rounded-lg shadow mb-7` |
| `stages-grid` | `grid gap-4` + style로 auto-fit |
| `stage-card` | `bg-gray-50 p-4 rounded border-l-4 border-blue-500` |
| `stage-card h4` | `mb-3 text-gray-800 capitalize text-sm font-semibold` |
| `metric-row` | `flex justify-between mb-2 text-sm` |
| `metric-row.error strong` | `text-red-700 font-semibold` |
| `resources-section` | `bg-white p-5 rounded-lg shadow mb-7` |
| `resources-grid` | `grid gap-5` + style로 auto-fit |
| `resource-card` | `text-center p-4 bg-gray-50 rounded` |
| `resource-card.critical` | `text-center p-4 bg-red-50 rounded` |
| `resource-bar` | `w-full h-5 bg-gray-200 rounded-full overflow-hidden mb-2` |
| `resource-fill` | inline style width 유지, gradient는 inline style 유지 |
| `resource-value` | `text-lg font-bold text-gray-800` (critical: `text-red-700`) |
| `alerts-section` | `bg-white p-5 rounded-lg shadow` |
| `alerts-list` | `flex flex-col gap-2` |
| `alert-item` | `grid grid-cols-[auto_auto_1fr_auto] gap-2 items-center p-3 rounded text-sm bg-gray-100` |
| `alert-item.critical` | + `bg-red-50 border-l-4 border-red-700` |
| `alert-item.warning` | + `bg-orange-50 border-l-4 border-orange-600` |
| `alert-item.info` | + `bg-blue-50 border-l-4 border-blue-600` |
| `alert-severity` | `font-bold text-xs px-1.5 py-0.5 rounded bg-black/10 whitespace-nowrap` |
| `alert-type` | `text-gray-500 uppercase text-xs font-semibold` |
| `alert-message` | `text-gray-800` |
| `alert-time` | `text-gray-400 text-xs whitespace-nowrap` |

> `repeat(auto-fit, minmax(..., 1fr))` 그리드는 Tailwind 임의값 사용:
> `className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4"`

### 5. CSS 파일 임포트 제거
Dashboard.jsx에서 `import "./Dashboard.css"` 제거.
Dashboard.module.css 파일 삭제.

---

## 주의사항
- `resource-fill`의 그라디언트(`linear-gradient(90deg, #4caf50, #ffc107, #ff5722)`)는 Tailwind 기본값에 없으므로 **inline style 유지**
- 동적 너비(`style={{ width: '...' }}`)도 inline style 유지
- 조건부 클래스(error, critical)는 JSX 삼항 연산자로 처리

---

## 검증
1. `npm run dev` 실행 후 localhost:5173 접속
2. 대시보드 레이아웃이 기존과 동일하게 표시되는지 확인
3. 알림 심각도 색상(critical/warning/info) 정상 표시 확인
4. 리소스 바 진행 애니메이션 정상 동작 확인
