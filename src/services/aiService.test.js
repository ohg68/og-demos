import { describe, it, expect } from 'vitest'
import { parseAIResponse } from './aiService'

describe('AI Service: parseAIResponse', () => {
    it('should parse a raw JSON array string', () => {
        const raw = '[{"note": "C4", "startTime": 0, "duration": 0.5}]'
        const result = parseAIResponse(raw)
        expect(result).toHaveLength(1)
        expect(result[0].note).toBe('C4')
        expect(result[0].endTime).toBe(0.5)
    })

    it('should extract JSON array from markdown code blocks', () => {
        const markdown = "Here is the melody:\n```json\n[{\n  \"note\": \"E4\",\n  \"startTime\": 1,\n  \"duration\": 1\n}]\n```"
        const result = parseAIResponse(markdown)
        expect(result).toHaveLength(1)
        expect(result[0].note).toBe('E4')
        expect(result[0].startTime).toBe(1)
    })

    it('should handle OpenAI style nested objects (notes property)', () => {
        const nested = '{"notes": [{"note": "G4", "startTime": 2, "duration": 0.5}]}'
        const result = parseAIResponse(nested)
        expect(result).toHaveLength(1)
        expect(result[0].note).toBe('G4')
        expect(result[0].endTime).toBe(2.5)
    })

    it('should handle "melody" property instead of "notes"', () => {
        const nested = '{"melody": [{"note": "A4", "startTime": 0, "duration": 1}]}'
        const result = parseAIResponse(nested)
        expect(result).toHaveLength(1)
        expect(result[0].note).toBe('A4')
    })

    it('should ensure numeric conversion for all fields', () => {
        const raw = '[{"note": "B4", "startTime": "1.5", "duration": "0.5", "midi": "71"}]'
        const result = parseAIResponse(raw)
        expect(result[0].startTime).toBe(1.5)
        expect(result[0].duration).toBe(0.5)
        expect(result[0].midi).toBe(71)
    })

    it('should return empty array on invalid input', () => {
        expect(parseAIResponse('not json at all')).toEqual([])
        expect(parseAIResponse('{"foo": "bar"}')).toEqual([])
    })
})
