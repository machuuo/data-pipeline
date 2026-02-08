# Check Pipeline - 데이터 파이프라인 모니터링 시스템

Node.js + Socket.IO + React 기반 실시간 데이터 파이프라인 모니터링 시스템입니다.

## 기능

- **실시간 메트릭 모니터링**: 처리량, 레이턴시, 에러율
- **4단계 파이프라인**: Ingestion → Processing → Validation → Aggregation
- **알림 시스템**: CPU/메모리 사용량, 에러율, 레이턴시 높음 감지
- **실시간 차트**: 처리량 및 레이턴시 시각화
- **리소스 모니터링**: CPU, 메모리 사용률 게이지
- **Mock 데이터**: 자동 배치 생성 및 처리

## 프로젝트 구조

```
check-pipeline/
├── backend/              # Node.js 백엔드
│   └── src/
│       ├── server.js    # Express + Socket.IO
│       ├── pipeline/    # 파이프라인 구현
│       ├── monitoring/  # 메트릭 및 알림
│       └── mock/        # Mock 데이터 생성기
└── frontend/            # Vite + React 프론트엔드
    └── src/
        ├── components/  # React 컴포넌트
        └── hooks/       # Socket.IO 훅
```

## 설치 및 실행

### 백엔드 실행

```bash
cd backend
npm install
npm run dev  # or npm start
```

서버는 `http://localhost:3001`에서 실행됩니다.

### 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
```

브라우저는 자동으로 `http://localhost:5173`에서 열립니다.

## API 엔드포인트

- `GET /api/stats` - 통계 조회
- `GET /api/metrics/latest` - 최신 메트릭 조회
- `GET /api/alerts` - 알림 목록 조회

## WebSocket 이벤트

### Server → Client
- `metrics:update` - 메트릭 업데이트 (5초마다)
- `alert:new` - 새로운 알림
- `metrics:history` - 메트릭 히스토리
- `logs:data` - 로그 데이터
- `alerts:data` - 알림 데이터

### Client → Server
- `request:metrics-history` - 메트릭 히스토리 요청
- `request:logs` - 로그 요청
- `request:alerts` - 알림 요청
- `alert:resolve` - 알림 해결

## 모니터링 메트릭

각 파이프라인 스테이지마다 다음 메트릭을 수집합니다:

- **throughput**: 초당 처리량 (records/sec)
- **avgLatency**: 평균 처리 시간 (ms)
- **errorRate**: 에러율 (%)
- **activeCount**: 진행 중인 작업 수

## 알림 임계값

- **에러율**: 5% 이상 (경고)
- **레이턴시**: 1000ms 이상 (경고)
- **CPU**: 80% 이상 (심각)
- **메모리**: 85% 이상 (심각)

## 기술 스택

- **Backend**: Express.js, Socket.IO, Node.js
- **Frontend**: React 18, Vite, Recharts
- **차트**: Recharts (라인, 바 차트)
- **실시간 통신**: Socket.IO

## Mock 데이터

시스템은 자동으로 2초마다 5~25개의 레코드를 포함한 배치를 생성합니다.

각 배치는:
1. Ingestion 스테이지에서 수신
2. Processing 스테이지에서 변환 처리
3. Validation 스테이지에서 검증 (5% 실패율)
4. Aggregation 스테이지에서 집계

## 라이선스

MIT
