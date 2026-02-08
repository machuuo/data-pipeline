import { useState, useEffect } from 'react';
import { useSocket } from '../hooks/useSocket';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import './Dashboard.css';

export default function Dashboard() {
  const { connected, on, emit } = useSocket();
  const [metrics, setMetrics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({ totalProcessed: 0, totalErrors: 0, uptime: 0 });
  const [metricsHistory, setMetricsHistory] = useState([]);

  useEffect(() => {
    if (!connected) return;

    // 메트릭 업데이트 수신
    const unsubMetrics = on('metrics:update', (data) => {
      setMetrics(data);
      setMetricsHistory(prev => [...prev, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        ...Object.entries(data.stages).reduce((acc, [stage, m]) => ({
          ...acc,
          [`${stage}_throughput`]: m.throughput,
          [`${stage}_latency`]: m.avgLatency
        }), {})
      }].slice(-20));
    });

    // 알림 수신
    const unsubAlert = on('alert:new', (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 10));
    });

    // 초기 데이터 요청
    emit('request:alerts');

    return () => {
      unsubMetrics();
      unsubAlert();
    };
  }, [connected, on, emit]);

  if (!connected) {
    return <div className="dashboard connecting">서버에 연결 중...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>📊 Data Pipeline Monitoring</h1>
        <div className="status-indicator connected">● 연결됨</div>
      </header>

      {/* 통계 섹션 */}
      <section className="stats-section">
        <div className="stat-card">
          <span className="stat-label">처리된 배치</span>
          <span className="stat-value">{stats.totalProcessed}</span>
        </div>
        <div className="stat-card error">
          <span className="stat-label">에러 발생</span>
          <span className="stat-value">{stats.totalErrors}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">가동시간</span>
          <span className="stat-value">{stats.uptime}분</span>
        </div>
      </section>

      {/* 메트릭 차트 */}
      {metricsHistory.length > 0 && (
        <section className="chart-section">
          <div className="chart-container">
            <h3>처리량 (records/sec)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metricsHistory}>
                <CartesianGrid />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="ingestion_throughput" stroke="#8884d8" name="Ingestion" dot={false} />
                <Line type="monotone" dataKey="processing_throughput" stroke="#82ca9d" name="Processing" dot={false} />
                <Line type="monotone" dataKey="validation_throughput" stroke="#ffc658" name="Validation" dot={false} />
                <Line type="monotone" dataKey="aggregation_throughput" stroke="#ff7c7c" name="Aggregation" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-container">
            <h3>평균 레이턴시 (ms)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={metricsHistory}>
                <CartesianGrid />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip />
                <Legend />
                <Bar dataKey="ingestion_latency" fill="#8884d8" name="Ingestion" />
                <Bar dataKey="processing_latency" fill="#82ca9d" name="Processing" />
                <Bar dataKey="validation_latency" fill="#ffc658" name="Validation" />
                <Bar dataKey="aggregation_latency" fill="#ff7c7c" name="Aggregation" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* 스테이지 상태 */}
      {metrics && (
        <section className="stages-section">
          <h3>🔄 파이프라인 스테이지</h3>
          <div className="stages-grid">
            {Object.entries(metrics.stages).map(([stageName, stageMetrics]) => (
              <div key={stageName} className="stage-card">
                <h4>{stageName}</h4>
                <div className="metric-row">
                  <span>처리량:</span>
                  <strong>{stageMetrics.throughput}</strong>
                </div>
                <div className="metric-row">
                  <span>레이턴시:</span>
                  <strong>{stageMetrics.avgLatency}ms</strong>
                </div>
                <div className={`metric-row ${stageMetrics.errorRate > 5 ? 'error' : ''}`}>
                  <span>에러율:</span>
                  <strong>{stageMetrics.errorRate}%</strong>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 리소스 모니터링 */}
      {metrics && (
        <section className="resources-section">
          <h3>⚙️ 시스템 리소스</h3>
          <div className="resources-grid">
            <div className={`resource-card ${metrics.systemResources.cpu > 80 ? 'critical' : ''}`}>
              <div className="resource-name">CPU</div>
              <div className="resource-bar">
                <div className="resource-fill" style={{ width: `${metrics.systemResources.cpu}%` }}></div>
              </div>
              <div className="resource-value">{metrics.systemResources.cpu}%</div>
            </div>
            <div className={`resource-card ${metrics.systemResources.memory > 85 ? 'critical' : ''}`}>
              <div className="resource-name">Memory</div>
              <div className="resource-bar">
                <div className="resource-fill" style={{ width: `${metrics.systemResources.memory}%` }}></div>
              </div>
              <div className="resource-value">{metrics.systemResources.memory}%</div>
            </div>
          </div>
        </section>
      )}

      {/* 알림 */}
      {alerts.length > 0 && (
        <section className="alerts-section">
          <h3>🚨 최근 알림</h3>
          <div className="alerts-list">
            {alerts.map(alert => (
              <div key={alert.id} className={`alert-item ${alert.severity}`}>
                <span className="alert-severity">{alert.severity.toUpperCase()}</span>
                <span className="alert-type">{alert.type}</span>
                <span className="alert-message">{alert.message}</span>
                <span className="alert-time">{new Date(alert.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
