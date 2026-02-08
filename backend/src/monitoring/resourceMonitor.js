import os from 'os';

export class ResourceMonitor {
  getSystemInfo() {
    const usage = process.memoryUsage();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();

    return {
      cpu: process.cpuUsage(),
      memory: {
        heapUsed: Math.round(usage.heapUsed / 1024 / 1024), // MB
        heapTotal: Math.round(usage.heapTotal / 1024 / 1024),
        rss: Math.round(usage.rss / 1024 / 1024),
        external: Math.round(usage.external / 1024 / 1024)
      },
      system: {
        totalMemory: Math.round(totalMem / 1024 / 1024),
        freeMemory: Math.round(freeMem / 1024 / 1024),
        uptime: Math.round(os.uptime())
      }
    };
  }
}
