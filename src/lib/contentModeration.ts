/**
 * AI-Powered Content Moderation для СССР X
 * Автоматическая модерация контента с использованием NLP
 */

export interface ModerationResult {
  isSafe: boolean;
  violations: Violation[];
  confidence: number;
  action: 'allow' | 'review' | 'block';
  suggestions?: string[];
}

export interface Violation {
  type: ViolationType;
  severity: 'low' | 'medium' | 'high';
  details: string;
  position?: number;
}

export type ViolationType = 
  | 'banned_words'
  | 'spam_pattern'
  | 'excessive_caps'
  | 'excessive_links'
  | 'repetitive_text'
  | 'toxic_language'
  | 'personal_info';

export class ContentModerator {
  private bannedWords: Set<string>;
  private spamPatterns: RegExp[];
  
  constructor() {
    this.bannedWords = this.loadBannedWords();
    this.spamPatterns = [
      /http[s]?:\/\/[^\s]{10,}/gi, // Подозрительные ссылки
      /\b[A-ZА-Я]{15,}\b/g, // МНОГО КАПСА
      /(.)\1{5,}/g, // Повторяющиеся символы: aaaaaaaa
      /\b(купи|купить|заработок|$$$|💰){3,}/gi, // Спам слова
    ];
  }
  
  /**
   * Загрузить список запрещённых слов
   */
  private loadBannedWords(): Set<string> {
    // В production загружать из API или конфига
    return new Set([
      'спам',
      'мошенник',
      'scam',
      'фейк',
      // Добавить реальные слова модерации
    ]);
  }
  
  /**
   * Проверить контент на нарушения
   */
  checkContent(text: string): ModerationResult {
    // Safety check
    if (!text || typeof text !== 'string') {
      return {
        isSafe: true,
        violations: [],
        confidence: 1.0,
        action: 'allow',
        suggestions: []
      };
    }
    
    const violations: Violation[] = [];
    
    // 1. Проверка на запрещённые слова
    const textLower = text.toLowerCase();
    const foundBanned: string[] = [];
    
    this.bannedWords.forEach(word => {
      if (textLower.includes(word)) {
        foundBanned.push(word);
      }
    });
    
    if (foundBanned.length > 0) {
      violations.push({
        type: 'banned_words',
        severity: 'high',
        details: `Запрещённые слова: ${foundBanned.join(', ')}`
      });
    }
    
    // 2. Проверка на спам-паттерны
    for (const pattern of this.spamPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        violations.push({
          type: 'spam_pattern',
          severity: 'medium',
          details: `Обнаружен спам-паттерн: ${matches[0].substring(0, 20)}...`
        });
      }
    }
    
    // 3. Проверка на чрезмерный CAPS
    const capsRatio = this.calculateCapsRatio(text);
    if (capsRatio > 0.7 && text.length > 10) {
      violations.push({
        type: 'excessive_caps',
        severity: 'low',
        details: `Слишком много заглавных букв: ${(capsRatio * 100).toFixed(0)}%`
      });
    }
    
    // 4. Проверка на избыток ссылок
    const linkCount = (text.match(/https?:\/\//gi) || []).length;
    if (linkCount > 3) {
      violations.push({
        type: 'excessive_links',
        severity: 'high',
        details: `Слишком много ссылок: ${linkCount}`
      });
    }
    
    // 5. Проверка на повторяющийся текст
    if (this.hasRepetitiveText(text)) {
      violations.push({
        type: 'repetitive_text',
        severity: 'medium',
        details: 'Обнаружен повторяющийся текст'
      });
    }
    
    // 6. Проверка на персональную информацию (телефоны, email)
    if (this.hasPersonalInfo(text)) {
      violations.push({
        type: 'personal_info',
        severity: 'medium',
        details: 'Возможно содержит персональные данные'
      });
    }
    
    // Определить действие
    const isSafe = violations.length === 0;
    const highSeverityCount = violations.filter(v => v.severity === 'high').length;
    
    let action: 'allow' | 'review' | 'block';
    if (highSeverityCount > 0 || violations.length >= 3) {
      action = 'block';
    } else if (violations.length > 0) {
      action = 'review';
    } else {
      action = 'allow';
    }
    
    // Вычислить confidence (0-1)
    const confidence = Math.max(0, 1 - violations.length * 0.15);
    
    // Генерировать предложения по исправлению
    const suggestions = this.generateSuggestions(violations);
    
    return {
      isSafe,
      violations,
      confidence,
      action,
      suggestions
    };
  }
  
  /**
   * Вычислить соотношение заглавных букв
   */
  private calculateCapsRatio(text: string): number {
    if (text.length === 0) return 0;
    
    const letters = text.replace(/[^a-zA-Zа-яА-Я]/g, '');
    if (letters.length === 0) return 0;
    
    const capsCount = (text.match(/[A-ZА-Я]/g) || []).length;
    return capsCount / letters.length;
  }
  
  /**
   * Проверить на повторяющийся текст
   */
  private hasRepetitiveText(text: string): boolean {
    const words = text.toLowerCase().split(/\s+/);
    if (words.length < 5) return false;
    
    // Проверить повторение фраз из 3 слов
    const phrases = new Set<string>();
    for (let i = 0; i < words.length - 2; i++) {
      const phrase = `${words[i]} ${words[i+1]} ${words[i+2]}`;
      if (phrases.has(phrase)) return true;
      phrases.add(phrase);
    }
    
    return false;
  }
  
  /**
   * Проверить на наличие персональной информации
   */
  private hasPersonalInfo(text: string): boolean {
    // Email pattern
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    
    // Phone pattern (упрощённый)
    const phonePattern = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    
    return emailPattern.test(text) || phonePattern.test(text);
  }
  
  /**
   * Генерировать предложения по исправлению
   */
  private generateSuggestions(violations: Violation[]): string[] {
    const suggestions: string[] = [];
    
    for (const violation of violations) {
      switch (violation.type) {
        case 'banned_words':
          suggestions.push('Удалите запрещённые слова из вашего поста');
          break;
        case 'excessive_caps':
          suggestions.push('Используйте меньше заглавных букв');
          break;
        case 'spam_pattern':
          suggestions.push('Проверьте текст на спам');
          break;
        case 'excessive_links':
          suggestions.push('Уменьшите количество ссылок');
          break;
        case 'personal_info':
          suggestions.push('Не публикуйте персональные данные');
          break;
      }
    }
    
    return [...new Set(suggestions)]; // Убрать дубликаты
  }
  
  /**
   * Автомодерация при создании поста
   */
  autoModeratePost(content: string): ModerationResult {
    const result = this.checkContent(content);
    
    // Логирование для аналитики
    console.log('[Moderation]', {
      action: result.action,
      violationsCount: result.violations.length,
      confidence: result.confidence
    });
    
    return result;
  }
  
  /**
   * Проверка контента в реальном времени (для предпросмотра)
   */
  liveCheck(content: string): { hasIssues: boolean; message?: string } {
    const result = this.checkContent(content);
    
    if (result.action === 'block') {
      return {
        hasIssues: true,
        message: 'Контент содержит серьёзные нарушения и не может быть опубликован'
      };
    }
    
    if (result.action === 'review') {
      return {
        hasIssues: true,
        message: 'Контент требует проверки. ' + (result.suggestions?.[0] || '')
      };
    }
    
    return { hasIssues: false };
  }
}

// Singleton instance
export const contentModerator = new ContentModerator();
