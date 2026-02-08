import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { PipelineOrchestrator } from './pipeline/orchestrator.js';
import { MetricsEngine } from './monitoring/metricsEngine.js';
import { AlertDetector } from './monitoring/alertDetector.js';
import { MockDataGenerator } from './mock/dataGenerator.js';
import { logger } from './utils/logger.js';

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

// 초기화
const orchestrator = new PipelineOrchestrator();
const metricsEngine = new MetricsEngine(orchestrator);
const alertDetector = new AlertDetector();
const dataGenerator = new MockDataGenerator();

// 메트릭 주기적 갱신 (5초마다)
setInterval(() => {
  const metrics = metricsEngine.calculateMetrics();
  const newAlerts = alertDetector.detectAlerts(metrics);

  io.emit('metrics:update', metrics);

  if (newAlerts.length > 0) {
    newAlerts.forEach(alert => {
      io.emit('alert:new', alert);
    });
  }
}, 5000);

// Mock 데이터 자동 생성 (2초마다)
dataGenerator.startAutomaticGeneration(orchestrator, 2000);

// 웹소켓 연결
io.on('connection', (socket) => {
  logger.log(`클라이언트 연결: ${socket.id}`);

  socket.emit('initial:stats', {
    totalProcessed: orchestrator.totalProcessed,
    totalErrors: orchestrator.totalErrors,
    uptime: Math.round(process.uptime())
  });

  socket.on('request:metrics-history', (options) => {
    const history = metricsEngine.getMetricsHistory(options?.limit || 50);
    socket.emit('metrics:history', history);
  });

  socket.on('request:logs', (filters) => {
    const events = orchestrator.getAllEvents();
    socket.emit('logs:data', events);
  });

  socket.on('request:alerts', () => {
    const alerts = alertDetector.getAllAlerts();
    socket.emit('alerts:data', alerts);
  });

  socket.on('alert:resolve', (alertId) => {
    alertDetector.resolveAlert(alertId);
    socket.emit('alert:resolved', alertId);
  });

  socket.on('disconnect', () => {
    logger.log(`클라이언트 연결 해제: ${socket.id}`);
  });
});

// HTTP 엔드포인트
app.get('/api/stats', (req, res) => {
  res.json({
    totalProcessed: orchestrator.totalProcessed,
    totalErrors: orchestrator.totalErrors,
    uptime: Math.round(process.uptime()),
    stages: Object.keys(orchestrator.stages).map(name => ({
      name,
      eventCount: orchestrator.stages[name].events.length
    }))
  });
});

app.get('/api/metrics/latest', (req, res) => {
  const history = metricsEngine.getMetricsHistory(1);
  res.json(history[0] || {});
});

app.get('/api/alerts', (req, res) => {
  res.json(alertDetector.getAllAlerts());
});

const PORT = 3001;
httpServer.listen(PORT, () => {
  logger.log(`서버가 포트 ${PORT}에서 실행 중입니다`);
});
