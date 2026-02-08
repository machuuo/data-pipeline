export class AlertDetector {
  constructor() {
    this.alerts = [];
    this.alertThresholds = {
      errorRate: 5,        // 5% 이상 에러
      latency: 1000,       // 1000ms 이상 레이턴시
      cpu: 80,             // 80% 이상 CPU
      memory: 85           // 85% 이상 메모리
    };
  }

  detectAlerts(metricsSnapshot) {
    const newAlerts = [];

    // 스테이지별 모니터링
    Object.entries(metricsSnapshot.stages).forEach(([stageName, metrics]) => {
      if (metrics.errorRate > this.alertThresholds.errorRate) {
        newAlerts.push({
          id: `alert-${Date.now()}-${Math.random()}`,
          severity: 'warning',
          type: 'error_spike',
          message: `${stageName} 스테이지에서 에러율 ${metrics.errorRate}%`,
          timestamp: new Date(),
          stage: stageName,
          resolved: false
        });
      }

      if (metrics.avgLatency > this.alertThresholds.latency) {
        newAlerts.push({
          id: `alert-${Date.now()}-${Math.random()}`,
          severity: 'warning',
          type: 'latency_high',
          message: `${stageName} 스테이지의 평균 레이턴시가 ${metrics.avgLatency}ms`,
          timestamp: new Date(),
          stage: stageName,
          resolved: false
        });
      }
    });

    // 시스템 리소스 모니터링
    if (metricsSnapshot.systemResources.cpu > this.alertThresholds.cpu) {
      newAlerts.push({
        id: `alert-${Date.now()}-${Math.random()}`,
        severity: 'critical',
        type: 'cpu_high',
        message: `CPU 사용률이 ${metricsSnapshot.systemResources.cpu}%`,
        timestamp: new Date(),
        resolved: false
      });
    }

    if (metricsSnapshot.systemResources.memory > this.alertThresholds.memory) {
      newAlerts.push({
        id: `alert-${Date.now()}-${Math.random()}`,
        severity: 'critical',
        type: 'memory_high',
        message: `메모리 사용률이 ${metricsSnapshot.systemResources.memory}%`,
        timestamp: new Date(),
        resolved: false
      });
    }

    this.alerts.push(...newAlerts);
    // 최대 200개 유지
    if (this.alerts.length > 200) {
      this.alerts = this.alerts.slice(-200);
    }

    return newAlerts;
  }

  getUnresolvedAlerts() {
    return this.alerts.filter(a => !a.resolved);
  }

  resolveAlert(alertId) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) alert.resolved = true;
  }

  getAllAlerts(limit = 50) {
    return this.alerts.slice(-limit);
  }
}
