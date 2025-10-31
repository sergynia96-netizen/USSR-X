// Русский: Circuit Breaker Pattern для graceful degradation
// Защищает от cascade failures при деградации сервисов

export class CircuitBreaker {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || 5;
    this.successThreshold = options.successThreshold || 2;
    this.timeout = options.timeout || 60000; // 1 minute
    this.name = options.name || 'unnamed';
    
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = 0;
    this.nextAttemptTime = 0;
  }

  async execute(fn) {
    // Check if circuit is OPEN
    if (this.state === 'OPEN') {
      if (Date.now() < this.nextAttemptTime) {
        throw new Error(`Circuit breaker [${this.name}] is OPEN`);
      }
      // Try to recover
      this.state = 'HALF_OPEN';
      this.successCount = 0;
      console.log(`[CircuitBreaker] ${this.name}: OPEN → HALF_OPEN (attempting recovery)`);
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure(error);
      throw error;
    }
  }

  onSuccess() {
    this.failureCount = 0;

    if (this.state === 'HALF_OPEN') {
      this.successCount++;
      if (this.successCount >= this.successThreshold) {
        this.state = 'CLOSED';
        console.log(`[CircuitBreaker] ${this.name}: HALF_OPEN → CLOSED (recovered)`);
      }
    }
  }

  onFailure(error) {
    this.lastFailureTime = Date.now();
    this.failureCount++;

    if (this.state === 'HALF_OPEN' || this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      this.nextAttemptTime = Date.now() + this.timeout;
      console.error(`[CircuitBreaker] ${this.name}: → OPEN (failures: ${this.failureCount})`, error.message);
    }
  }

  getState() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      nextAttemptTime: this.nextAttemptTime,
    };
  }

  reset() {
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = 0;
    this.nextAttemptTime = 0;
    console.log(`[CircuitBreaker] ${this.name}: Reset to CLOSED`);
  }
}

// Русский: Circuit breaker instances для разных сервисов
export const circuitBreakers = {
  postgres: new CircuitBreaker({ name: 'PostgreSQL', failureThreshold: 5, timeout: 30000 }),
  redis: new CircuitBreaker({ name: 'Redis', failureThreshold: 3, timeout: 15000 }),
  mongodb: new CircuitBreaker({ name: 'MongoDB', failureThreshold: 5, timeout: 30000 }),
  minio: new CircuitBreaker({ name: 'MinIO', failureThreshold: 5, timeout: 30000 }),
};

// Русский: Helper функция для выполнения с circuit breaker
export async function withCircuitBreaker(breakerName, fn) {
  const breaker = circuitBreakers[breakerName];
  if (!breaker) {
    throw new Error(`Circuit breaker ${breakerName} not found`);
  }
  return breaker.execute(fn);
}

