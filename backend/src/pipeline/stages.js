export const STAGES = ['ingestion', 'processing', 'validation', 'aggregation'];

export class Stage {
  constructor(name) {
    this.name = name;
    this.events = [];
  }

  async process(data) {
    const startTime = Date.now();
    const recordCount = data.records?.length || 1;
    const recordSize = JSON.stringify(data).length;

    try {
      // 랜덤하게 실패 시뮬레이션 (5% 확률)
      if (Math.random() < 0.05) {
        throw new Error(`${this.name} processing failed`);
      }

      const duration = Math.random() * 1000 + 200; // 200~1200ms
      await new Promise(resolve => setTimeout(resolve, duration));

      const event = {
        id: `${this.name}-${Date.now()}`,
        stageName: this.name,
        timestamp: new Date(),
        status: 'completed',
        duration: Math.round(duration),
        recordCount,
        recordSize
      };

      this.events.push(event);
      return { success: true, data, event };
    } catch (error) {
      const event = {
        id: `${this.name}-${Date.now()}`,
        stageName: this.name,
        timestamp: new Date(),
        status: 'failed',
        duration: Date.now() - startTime,
        recordCount,
        recordSize,
        error: { message: error.message }
      };

      this.events.push(event);
      return { success: false, error: error.message, event };
    }
  }

  getRecentEvents(limit = 100) {
    return this.events.slice(-limit);
  }
}
