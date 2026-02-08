import { STAGES, Stage } from './stages.js';
import { logger } from '../utils/logger.js';

export class PipelineOrchestrator {
  constructor() {
    this.stages = {};
    STAGES.forEach(stage => {
      this.stages[stage] = new Stage(stage);
    });
    this.totalProcessed = 0;
    this.totalErrors = 0;
  }

  async processBatch(data) {
    let currentData = data;

    for (const stageName of STAGES) {
      const stage = this.stages[stageName];
      const result = await stage.process(currentData);

      if (!result.success) {
        this.totalErrors++;
        logger.error(`Batch failed at ${stageName}: ${result.error}`);
        return { success: false, failedStage: stageName, event: result.event };
      }

      currentData = result.data;
    }

    this.totalProcessed++;
    logger.log(`Batch processed successfully. Total: ${this.totalProcessed}`);
    return { success: true };
  }

  getAllEvents() {
    const allEvents = [];
    STAGES.forEach(stageName => {
      allEvents.push(...this.stages[stageName].getRecentEvents());
    });
    return allEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  getStats() {
    return {
      totalProcessed: this.totalProcessed,
      totalErrors: this.totalErrors,
      stages: STAGES.map(name => ({
        name,
        eventCount: this.stages[name].events.length
      }))
    };
  }
}
