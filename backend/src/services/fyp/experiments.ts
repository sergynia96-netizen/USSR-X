// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FYP ALGORITHM - A/B TESTING FRAMEWORK                        ║
// ║              Фреймворк для экспериментов                                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import * as crypto from 'crypto';
import type { MongoClient, Document } from 'mongodb';

/**
 * Experiment configuration
 */
export interface ExperimentConfig {
  name: string;
  controlWeight: number; // 0.5 = 50% users get control
  treatmentWeight: number; // 0.5 = 50% users get treatment
  metrics: string[]; // What to measure: ['ctr', 'dwell_time', 'engagement_rate']
  duration: number; // Days
  minSampleSize: number;
}

/**
 * A/B Test results
 */
export interface ABTestResults {
  control: {
    _id: string;
    avgEngagement: number;
    count: number;
  } | undefined;
  treatment: {
    _id: string;
    avgEngagement: number;
    count: number;
  } | undefined;
  statisticalSignificance: number; // P-value (0-1)
}

/**
 * Русский: Менеджер A/B тестов для FYP
 */
export class ABTestManager {
  private mongo: MongoClient;

  constructor(mongo: MongoClient) {
    this.mongo = mongo;
  }

  /**
   * Assign user to experiment variant (control or treatment)
   * Deterministic based on user ID + experiment name
   */
  async assignVariant(
    userId: string,
    experimentName: string
  ): Promise<'control' | 'treatment'> {
    // Hash user ID with experiment name
    const hash = crypto
      .createHash('md5')
      .update(`${userId}:${experimentName}`)
      .digest('hex');

    // Convert hash to number (0-1)
    const hashValue = parseInt(hash.substring(0, 8), 16) / 0xffffffff;

    // Assign based on weights (default 50/50)
    return hashValue < 0.5 ? 'control' : 'treatment';
  }

  /**
   * Record metric for experiment
   */
  async recordMetric(
    userId: string,
    experimentName: string,
    metricName: string,
    value: number
  ): Promise<void> {
    try {
      const variant = await this.assignVariant(userId, experimentName);

      // Store in MongoDB for analysis
      await this.mongo.db('ussrx').collection('experiments').insertOne({
        userId,
        experimentName,
        variant,
        metricName,
        value,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error('[ABTestManager] Failed to record metric:', error);
      // Don't throw - metrics shouldn't break the flow
    }
  }

  /**
   * Analyze experiment results
   */
  async analyzeResults(experimentName: string): Promise<ABTestResults> {
    try {
      const results = (await this.mongo
        .db('ussrx')
        .collection('experiments')
        .aggregate([
          { $match: { experimentName } },
          {
            $group: {
              _id: '$variant',
              avgEngagement: { $avg: '$value' },
              count: { $sum: 1 },
            },
          },
        ])
        .toArray()) as Array<{
        _id: string;
        avgEngagement: number;
        count: number;
      }>;

      return {
        control: results.find((r) => r._id === 'control'),
        treatment: results.find((r) => r._id === 'treatment'),
        statisticalSignificance: this.computePValue(results),
      };
    } catch (error) {
      console.error('[ABTestManager] Failed to analyze results:', error);
      return {
        control: undefined,
        treatment: undefined,
        statisticalSignificance: 0,
      };
    }
  }

  /**
   * Simple P-value computation (t-test approximation)
   * For production, use proper statistical library
   */
  private computePValue(results: any[]): number {
    const control = results.find((r) => r._id === 'control');
    const treatment = results.find((r) => r._id === 'treatment');

    if (!control || !treatment || control.count < 30 || treatment.count < 30) {
      return 1; // Not enough data
    }

    // Simplified t-test (for production, use proper statistical library)
    const meanDiff = treatment.avgEngagement - control.avgEngagement;
    const pooledStd = Math.sqrt(
      (1 / control.count + 1 / treatment.count) *
        ((control.count - 1) * 0.1 + (treatment.count - 1) * 0.1)
    );

    const tStat = meanDiff / pooledStd;
    const pValue = 1 - Math.abs(tStat) / 10; // Simplified approximation

    return Math.max(0, Math.min(1, pValue));
  }
}

/**
 * Factory function to create AB test manager
 */
export function createABTestManager(mongo: MongoClient): ABTestManager {
  return new ABTestManager(mongo);
}

