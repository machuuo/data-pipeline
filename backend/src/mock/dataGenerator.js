export class MockDataGenerator {
  generateBatch(size = 10) {
    const records = [];
    for (let i = 0; i < size; i++) {
      records.push({
        id: `record-${Date.now()}-${i}`,
        timestamp: new Date(),
        value: Math.random() * 1000,
        status: Math.random() > 0.1 ? 'valid' : 'invalid'
      });
    }
    return { records, batchId: `batch-${Date.now()}` };
  }

  startAutomaticGeneration(orchestrator, interval = 2000) {
    return setInterval(async () => {
      const batch = this.generateBatch(Math.floor(Math.random() * 20) + 5);
      await orchestrator.processBatch(batch);
    }, interval);
  }
}
