/**
 * Enhanced logging utilities for multi-agent workflow debugging
 * 
 * This module provides comprehensive logging for tracking:
 * - User messages and inputs
 * - Agent responses and streaming
 * - Tool calls and their results
 * - Workflow state changes
 */

type LogLevel = 'info' | 'debug' | 'warn' | 'error';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  category: string;
  message: string;
  data?: unknown;
}

class WorkflowLogger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000;

  private log(level: LogLevel, category: string, message: string, data?: unknown) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      category,
      message,
      data,
    };

    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Console output with emoji indicators
    const emoji = {
      info: 'ℹ️',
      debug: '🔍',
      warn: '⚠️',
      error: '❌',
    }[level];

    const consoleMethod = level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log';
    
    if (data !== undefined) {
      console[consoleMethod](`${emoji} [${category}] ${message}`, data);
    } else {
      console[consoleMethod](`${emoji} [${category}] ${message}`);
    }
  }

  userMessage(content: string) {
    this.log('info', 'USER INPUT', 'Message sent', { content, length: content.length });
  }

  responseStart() {
    this.log('info', 'WORKFLOW', 'Response generation started');
  }

  responseEnd() {
    this.log('info', 'WORKFLOW', 'Response generation completed');
  }

  toolCall(toolName: string, params: Record<string, unknown>) {
    this.log('info', 'TOOL CALL', `Tool invoked: ${toolName}`, params);
  }

  toolResult(toolName: string, result: unknown) {
    this.log('info', 'TOOL RESULT', `Tool completed: ${toolName}`, result);
  }

  textChunk(chunk: string, accumulated?: string) {
    this.log('debug', 'STREAMING', 'Text chunk received', {
      chunkLength: chunk.length,
      accumulatedLength: accumulated?.length,
      preview: chunk.slice(0, 100),
    });
  }

  error(context: string, error: unknown) {
    this.log('error', 'ERROR', context, {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  }

  threadChange() {
    this.log('info', 'WORKFLOW', 'Thread changed - resetting state');
  }

  sessionCreated(sessionInfo: { workflowId: string }) {
    this.log('info', 'SESSION', 'ChatKit session created', sessionInfo);
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
    console.clear();
    console.log('🧹 [LOGGER] Logs cleared');
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  downloadLogs() {
    if (typeof window === 'undefined') return;
    
    const content = this.exportLogs();
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-logs-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('💾 [LOGGER] Logs downloaded');
  }
}

// Export singleton instance
export const workflowLogger = new WorkflowLogger();

// Make it available in browser console for debugging
if (typeof window !== 'undefined') {
  (window as any).workflowLogger = workflowLogger;
  console.log('📝 [LOGGER] Workflow logger initialized');
  console.log('💡 Use window.workflowLogger.downloadLogs() to export logs');
  console.log('💡 Use window.workflowLogger.clearLogs() to clear logs');
}
