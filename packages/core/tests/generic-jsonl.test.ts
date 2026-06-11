import { describe, expect, it } from 'vitest'
import { GenericJsonlParser } from '../src/parsers/generic-jsonl.js'
import type { ParseContext } from '../src/types.js'

describe('GenericJsonlParser', () => {
  const baseContext: ParseContext = {
    sourceFile: '/tmp/generic.jsonl',
    lineOffset: 0,
    sessionId: 'generic-session',
    tool: 'antigravity',
    now: 1776738085700,
    device: 'test-device',
    deviceInstanceId: 'device-123',
  }

  it('subtracts cached tokens from input when input_tokens_details is present', () => {
    const parser = new GenericJsonlParser('antigravity')
    const line = JSON.stringify({
      usage: {
        input_tokens: 1000,
        output_tokens: 500,
        input_tokens_details: { cached_tokens: 400 },
        output_tokens_details: { reasoning_tokens: 200 },
      },
      model: 'gpt-5',
    })

    const result = parser.parseLine(line, baseContext)
    expect(result).not.toBeNull()
    expect(result!.record!.inputTokens).toBe(600)
    expect(result!.record!.cacheReadTokens).toBe(400)
    expect(result!.record!.outputTokens).toBe(500)
    expect(result!.record!.thinkingTokens).toBe(200)
  })

  it('subtracts explicit cache_read_input_tokens when details block is absent', () => {
    const parser = new GenericJsonlParser('antigravity')
    const line = JSON.stringify({
      usage: {
        input_tokens: 900,
        output_tokens: 300,
        cache_read_input_tokens: 250,
      },
      model: 'gpt-5',
    })

    const result = parser.parseLine(line, baseContext)
    expect(result).not.toBeNull()
    expect(result!.record!.inputTokens).toBe(650)
    expect(result!.record!.cacheReadTokens).toBe(250)
  })
})
