# Multi-Agent Workflow Logging Guide

This guide explains how to use the enhanced logging features to debug your multi-agent workflows.

## Overview

The application now includes comprehensive logging that tracks every step of your multi-agent workflow execution, making it easy to diagnose issues and understand what's happening at each stage.

## What Gets Logged

### 🔵 User Messages
Every message you send is logged with:
- Message content
- Message length
- Timestamp

### 🚀 Workflow Execution
- **Response Start**: When the agent begins generating a response
- **Response End**: When the agent completes the response
- **Thread Changes**: When the conversation thread is reset or changed

### 🔧 Tool Calls
All tool invocations are logged with:
- Tool name
- Parameters passed to the tool
- Tool execution result

### ❌ Errors
Any errors that occur are logged with:
- Error context
- Error message
- Stack trace (when available)

### 📝 Session Events
- Session creation with workflow ID

## Viewing Logs

### Browser Console

All logs are automatically displayed in your browser's developer console with emoji indicators:

- `ℹ️` - Informational logs
- `🔍` - Debug logs
- `⚠️` - Warnings
- `❌` - Errors

To open the developer console:
- **Chrome/Edge**: Press `F12` or `Cmd+Option+I` (Mac) / `Ctrl+Shift+I` (Windows)
- **Firefox**: Press `F12` or `Cmd+Option+K` (Mac) / `Ctrl+Shift+K` (Windows)
- **Safari**: Press `Cmd+Option+C`

## Advanced Debugging

### Export Logs

You can download all logs as a JSON file for detailed analysis:

```javascript
// In the browser console:
window.workflowLogger.downloadLogs()
```

This will download a file named `workflow-logs-[timestamp].json` containing all logged events.

### Clear Logs

To clear the console and reset the log history:

```javascript
// In the browser console:
window.workflowLogger.clearLogs()
```

### View All Logs Programmatically

To inspect all logged events:

```javascript
// In the browser console:
window.workflowLogger.getLogs()
```

This returns an array of all log entries with full details.

## Debugging Multi-Agent Workflows

When debugging a multi-agent workflow that's not responding correctly:

1. **Open the browser console** before sending a message
2. **Send your test message** and watch the logs appear in real-time
3. **Look for the sequence**:
   ```
   ℹ️ [USER INPUT] Message sent
   ℹ️ [WORKFLOW] Response generation started
   ℹ️ [TOOL CALL] Tool invoked: [tool_name]  (if tools are called)
   ℹ️ [TOOL RESULT] Tool completed: [tool_name]  (if tools are called)
   ℹ️ [WORKFLOW] Response generation completed
   ```

4. **Check for issues**:
   - Is the user message being captured correctly?
   - Are tools being called with the right parameters?
   - Are there any error messages?
   - Does the workflow complete or hang?

5. **Export logs** if you need to share them with others or analyze them later

## Example Log Output

Here's what a typical successful interaction looks like:

```
ℹ️ [USER INPUT] Message sent { content: "What can you do?", length: 15 }
ℹ️ [WORKFLOW] Response generation started
ℹ️ [TOOL CALL] Tool invoked: get_capabilities { "scope": "all" }
ℹ️ [TOOL RESULT] Tool completed: get_capabilities { success: true, data: {...} }
ℹ️ [WORKFLOW] Response generation completed
```

## Common Issues

### No Logs Appearing

If you don't see any logs:
1. Make sure you have the browser console open
2. Check that you're in development mode (`npm run dev`)
3. Verify that `window.workflowLogger` exists in the console

### Missing Tool Calls

If you expect tool calls but don't see them:
1. Check the tool configuration in your Agent Builder workflow
2. Verify the tool names match what you expect
3. Look for any error messages before the tool call should happen

### Workflow Hangs

If the response starts but never completes:
1. Look for the last log entry before it hangs
2. Check if a tool call was made but never returned a result
3. Export the logs and review the sequence of events

## Tips

- Keep the console open while testing to see logs in real-time
- Use `Cmd/Ctrl + K` to clear the console for a fresh view
- Filter console logs by typing "WORKFLOW", "TOOL", "USER", etc. in the console filter box
- Export logs before refreshing the page - they'll be lost otherwise!

## Need More Help?

If you're still having issues:
1. Export your logs using `window.workflowLogger.downloadLogs()`
2. Check your workflow configuration in Agent Builder
3. Verify your API key has access to the workflow
4. Review the OpenAI API status page for any outages
