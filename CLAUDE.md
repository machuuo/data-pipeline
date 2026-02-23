# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Check Pipeline** - A real-time data pipeline monitoring system built with Node.js, Socket.IO, and React.

Monitors throughput, latency, and error rates across a 4-stage pipeline (Ingestion → Processing → Validation → Aggregation) with real-time alerts and visualization.

## Development Commands

### Run Both Concurrently (from root)
```bash
npm install                           # Install dependencies for all packages
npm run dev                           # Run backend + frontend simultaneously
npm start                             # Run backend (prod) + frontend (dev)
```

### Individual Commands

**Backend**:
```bash
cd backend
npm install
npm run dev          # Development mode (--watch enabled)
npm start            # Production mode
```

Or from root:
```bash
npm run backend      # Run only backend dev
```

**Frontend**:
```bash
cd frontend
npm install
npm run dev          # Vite dev server (localhost:5173)
npm run build        # Production build
npm run preview      # Preview build
```

Or from root:
```bash
npm run frontend     # Run only frontend dev
```

Uses `concurrently` package to run backend and frontend in parallel.

## Architecture

### Backend Structure
- **server.js**: Express + Socket.IO entry point
  - HTTP endpoints: `/api/stats`, `/api/metrics/latest`, `/api/alerts`
  - Metrics calculation and broadcast every 5 seconds
  - Auto-generates mock data every 2 seconds

- **pipeline/orchestrator.js**: Pipeline orchestration
  - Manages 4 stages
  - Batch processing and statistics collection
  - Stores events per stage

- **pipeline/stages.js**: Individual stage implementation
  - Each stage simulates 200-1200ms processing time
  - 5% failure rate for error simulation
  - Records count, size, and processing duration

- **monitoring/metricsEngine.js**: Metrics calculation
  - Computes throughput, avg latency, and error rate per stage
  - Based on 50 most recent events
  - Collects system resources (CPU, memory, uptime)

- **monitoring/alertDetector.js**: Alert detection
  - Thresholds: error rate 5%, latency 1000ms, CPU 80%, memory 85%

- **mock/dataGenerator.js**: Mock data generation
  - Generates batch of 5-25 records every 2 seconds

### Frontend Structure
- **React 18 + Vite** stack
- **Recharts**: Line/bar chart visualization
- **useSocket hook**: Socket.IO client connection
- **Dashboard**: Main UI component

## WebSocket Events

### Server → Client
- `metrics:update`: Metrics update (every 5 seconds)
- `alert:new`: New alert
- `metrics:history`: History query response
- `logs:data`: Log data
- `alerts:data`: Alert list

### Client → Server
- `request:metrics-history`: Request metrics history
- `request:logs`: Request logs
- `request:alerts`: Request alerts
- `alert:resolve`: Resolve alert

## Key Data Structures

**Metrics Snapshot**:
```js
{
  timestamp: Date,
  stages: {
    [stageName]: {
      throughput: number,      // records processed per second
      avgLatency: number,      // avg processing time (ms)
      errorRate: number,       // error rate (%)
      activeCount: number      // events in progress
    }
  },
  systemResources: {
    cpu: number,              // CPU usage (%)
    memory: number,           // memory usage (%)
    uptime: number            // uptime (minutes)
  }
}
```

**Event**:
```js
{
  id: string,
  stageName: string,
  timestamp: Date,
  status: 'completed' | 'failed',
  duration: number,          // processing time (ms)
  recordCount: number,
  recordSize: number,
  error?: { message: string }
}
```

## Performance Considerations

- Metrics history: Max 100 snapshots (memory management)
- Stage events: Max 100 recent events per stage
- Metrics calculation: Based on 50 most recent events per stage
