import { useState, useEffect } from "react";
import { useSocket } from "../../hooks/useSocket";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

export default function Dashboard() {
  const { connected, on, emit } = useSocket();
  const [metrics, setMetrics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({
    totalProcessed: 0,
    totalErrors: 0,
    uptime: 0,
  });
  const [metricsHistory, setMetricsHistory] = useState([]);

  useEffect(() => {
    if (!connected) return;

    // 메트릭 업데이트 수신
    const unsubMetrics = on("metrics:update", (data) => {
      setMetrics(data);
      setMetricsHistory((prev) =>
        [
          ...prev,
          {
            time: new Date(data.timestamp).toLocaleTimeString(),
            ...Object.entries(data.stages).reduce(
              (acc, [stage, m]) => ({
                ...acc,
                [`${stage}_throughput`]: m.throughput,
                [`${stage}_latency`]: m.avgLatency,
              }),
              {},
            ),
          },
        ].slice(-20),
      );
    });

    // 알림 수신
    const unsubAlert = on("alert:new", (alert) => {
      setAlerts((prev) => [alert, ...prev].slice(0, 10));
    });

    // 초기 데이터 요청
    emit("request:alerts");

    return () => {
      unsubMetrics();
      unsubAlert();
    };
  }, [connected, on, emit]);

  if (!connected) {
    return <div className="flex items-center justify-center h-screen text-lg text-stat-label-text bg-dashboard-bg">서버에 연결 중...</div>;
  }

  return (
    <div className="p-5 bg-dashboard-bg min-h-screen">
      <header className="flex justify-between items-center mb-7 bg-white p-5 rounded-lg shadow-custom">
        <h1 className="m-0 text-2xl text-header-text">📊 Data Pipeline Monitoring</h1>
        <div className="px-4 py-2 rounded-full text-sm font-bold bg-status-bg text-status-text">● 연결됨</div>
      </header>

      {/* 통계 섹션 */}
      <section className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-7">
        <div className="bg-white p-5 rounded-lg shadow-custom text-center">
          <span className="block text-xs text-stat-label-text uppercase tracking-wider mb-2">처리된 배치</span>
          <span className="block text-4xl font-bold text-stat-card-text">{stats.totalProcessed}</span>
        </div>
        <div className="bg-stat-error-bg p-5 rounded-lg shadow-custom text-center">
          <span className="block text-xs text-stat-label-text uppercase tracking-wider mb-2">에러 발생</span>
          <span className="block text-4xl font-bold text-stat-error-text">{stats.totalErrors}</span>
        </div>
        <div className="bg-white p-5 rounded-lg shadow-custom text-center">
          <span className="block text-xs text-stat-label-text uppercase tracking-wider mb-2">가동시간</span>
          <span className="block text-4xl font-bold text-stat-card-text">{stats.uptime}분</span>
        </div>
      </section>

      {/* 메트릭 차트 */}
      {metricsHistory.length > 0 && (
        <section className="grid grid-cols-[repeat(auto-fit,minmax(500px,1fr))] gap-5 mb-7">
          <div className="bg-white p-5 rounded-lg shadow-custom">
            <h3 className="mt-0 mb-5 text-base text-chart-text">처리량 (records/sec)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metricsHistory}>
                <CartesianGrid />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="ingestion_throughput"
                  stroke="#8884d8"
                  name="Ingestion"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="processing_throughput"
                  stroke="#82ca9d"
                  name="Processing"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="validation_throughput"
                  stroke="#ffc658"
                  name="Validation"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="aggregation_throughput"
                  stroke="#ff7c7c"
                  name="Aggregation"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-5 rounded-lg shadow-custom">
            <h3 className="mt-0 mb-5 text-base text-chart-text">평균 레이턴시 (ms)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={metricsHistory}>
                <CartesianGrid />
                <XAxis dataKey="time" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="ingestion_latency"
                  fill="#8884d8"
                  name="Ingestion"
                />
                <Bar
                  dataKey="processing_latency"
                  fill="#82ca9d"
                  name="Processing"
                />
                <Bar
                  dataKey="validation_latency"
                  fill="#ffc658"
                  name="Validation"
                />
                <Bar
                  dataKey="aggregation_latency"
                  fill="#ff7c7c"
                  name="Aggregation"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* 스테이지 상태 */}
      {metrics && (
        <section className="bg-white p-5 rounded-lg shadow-custom mb-7">
          <h3 className="mt-0 mb-5 text-chart-text">🔄 파이프라인 스테이지</h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
            {Object.entries(metrics.stages).map(([stageName, stageMetrics]) => (
              <div key={stageName} className="bg-card-light p-4 rounded border-l-4 border-stage-border">
                <h4 className="m-0 mb-3 text-stat-card-text capitalize text-sm font-semibold">{stageName}</h4>
                <div className="flex justify-between mb-2 text-sm">
                  <span className="text-stat-label-text">처리량:</span>
                  <strong className="text-stat-card-text font-semibold">{stageMetrics.throughput}</strong>
                </div>
                <div className="flex justify-between mb-2 text-sm">
                  <span className="text-stat-label-text">레이턴시:</span>
                  <strong className="text-stat-card-text font-semibold">{stageMetrics.avgLatency}ms</strong>
                </div>
                <div className="flex justify-between mb-2 text-sm">
                  <span className="text-stat-label-text">에러율:</span>
                  <strong className={stageMetrics.errorRate > 5 ? "text-stat-error-text font-semibold" : "text-stat-card-text font-semibold"}>{stageMetrics.errorRate}%</strong>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 리소스 모니터링 */}
      {metrics && (
        <section className="bg-white p-5 rounded-lg shadow-custom mb-7">
          <h3 className="mt-0 mb-5 text-chart-text">⚙️ 시스템 리소스</h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-5">
            <div className={metrics.systemResources.cpu > 80 ? "text-center p-4 bg-stat-error-bg rounded" : "text-center p-4 bg-card-light rounded"}>
              <div className="text-sm font-semibold mb-2 text-stat-card-text">CPU</div>
              <div className="w-full h-5 bg-gray-200 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-gradient-to-r from-green-500 via-yellow-400 to-red-500"
                  style={{ width: `${metrics.systemResources.cpu}%` }}
                ></div>
              </div>
              <div className={metrics.systemResources.cpu > 80 ? "text-lg font-bold text-stat-error-text" : "text-lg font-bold text-stat-card-text"}>{metrics.systemResources.cpu}%</div>
            </div>
            <div className={metrics.systemResources.memory > 85 ? "text-center p-4 bg-stat-error-bg rounded" : "text-center p-4 bg-card-light rounded"}>
              <div className="text-sm font-semibold mb-2 text-stat-card-text">Memory</div>
              <div className="w-full h-5 bg-gray-200 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-gradient-to-r from-green-500 via-yellow-400 to-red-500"
                  style={{ width: `${metrics.systemResources.memory}%` }}
                ></div>
              </div>
              <div className={metrics.systemResources.memory > 85 ? "text-lg font-bold text-stat-error-text" : "text-lg font-bold text-stat-card-text"}>{metrics.systemResources.memory}%</div>
            </div>
          </div>
        </section>
      )}

      {/* 알림 */}
      {alerts.length > 0 && (
        <section className="bg-white p-5 rounded-lg shadow-custom">
          <h3 className="mt-0 mb-4 text-chart-text">🚨 최근 알림</h3>
          <div className="flex flex-col gap-2.5">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`grid grid-cols-[auto_auto_1fr_auto] gap-2 items-center p-3 rounded text-sm ${
                  alert.severity === 'critical' ? 'bg-alert-critical-bg border-l-4 border-alert-critical-border' :
                  alert.severity === 'warning' ? 'bg-alert-warning-bg border-l-4 border-alert-warning-border' :
                  alert.severity === 'info' ? 'bg-alert-info-bg border-l-4 border-alert-info-border' :
                  'bg-gray-100'
                }`}
              >
                <span className="font-bold text-xs px-1.5 py-0.5 rounded bg-black/10 whitespace-nowrap">{alert.severity.toUpperCase()}</span>
                <span className="text-stat-label-text uppercase text-xs font-semibold">{alert.type}</span>
                <span className="text-stat-card-text">{alert.message}</span>
                <span className="text-gray-400 text-xs whitespace-nowrap">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
