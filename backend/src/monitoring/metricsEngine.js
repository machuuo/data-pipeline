import os from 'os';
import { STAGES } from '../pipeline/stages.js';

export class MetricsEngine {
  constructor(orchestrator) {
    this.orchestrator = orchestrator;
    this.metricsHistory = [];
  }

  calculateMetrics() {
    const snapshot = {
      timestamp: new Date(),
      stages: {},
      systemResources: this.getSystemResources()
    };

    STAGES.forEach(stageName => {
      const stage = this.orchestrator.stages[stageName];
      const recentEvents = stage.getRecentEvents(50);

      const completedEvents = recentEvents.filter(e => e.status === 'completed');
      const failedEvents = recentEvents.filter(e => e.status === 'failed');

      const avgLatency = completedEvents.length > 0
        ? completedEvents.reduce((sum, e) => sum + e.duration, 0) / completedEvents.length
        : 0;

      const throughput = recentEvents.length > 0
        ? recentEvents.reduce((sum, e) => sum + e.recordCount, 0) / 50
        : 0;

      const errorRate = recentEvents.length > 0
        ? (failedEvents.length / recentEvents.length) * 100
        : 0;

      snapshot.stages[stageName] = {
        throughput: Math.round(throughput * 100) / 100,
        avgLatency: Math.round(avgLatency),
        errorRate: Math.round(errorRate * 100) / 100,
        activeCount: recentEvents.length
      };
    });

    this.metricsHistory.push(snapshot);
    // 최대 100개 유지
    if (this.metricsHistory.length > 100) {
      this.metricsHistory.shift();
    }

    return snapshot;
  }

  getSystemResources() {
    const usage = process.memoryUsage();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();

    return {
      cpu: Math.round(Math.random() * 80), // Mock CPU
      memory: Math.round((totalMem - freeMem) / totalMem * 100),
      uptime: Math.round(process.uptime() / 60) // 분 단위
    };
  }

  getMetricsHistory(limit = 50) {
    return this.metricsHistory.slice(-limit);
  }
}
