import { generateDrumPattern } from './drumGenerator'
import { generateBassLine } from './bassGenerator'

/**
 * AI Service for musical melody cleaning.
 */

export async function cleanMelody(rawNotes, key, bpm, provider = 'claude', keys = {}) {
  const apiKey = keys[provider]

  if (!apiKey) {
    console.warn(`${provider} API key not set, returning raw melody`)
    return rawNotes
  }

  const prompt = `You are a music theory expert and MIDI transcription assistant. 
Given these extracted notes from a hummed melody, clean them up to be more musically coherent and ready for MIDI playback.

Project Context:
- Key: ${key}
- BPM: ${bpm}

Raw Transcribed Notes (JSON):
${JSON.stringify(rawNotes.map((n) => ({ note: n.note, startTime: n.startTime.toFixed(3), duration: n.duration.toFixed(3) })))}

Strict Processing Rules:
1. NOISE REDUCTION: Remove notes shorter than 0.05s or that represent pitch glitches (extreme jumps).
2. KEY ADHERENCE: Snap all notes to the ${key} scale. If a note is between two scale degrees, pick the more harmonic one.
3. RHYTHM: Lightly quantize start times and durations to reasonable musical increments (e.g., 1/16th notes at ${bpm} BPM).
4. CONTINUITY: Merge consecutive notes of the same pitch if the gap is < 0.05s.
5. FORMAT: Return ONLY a valid JSON array of objects with {note, startTime, duration, midi}.

Return ONLY the raw JSON array. DO NOT include code blocks, explanations, or any other text.`

  try {
    switch (provider) {
      case 'claude':
        return await callClaude(prompt, apiKey)
      case 'gemini':
        return await callGemini(prompt, apiKey)
      case 'openai':
        return await callOpenAI(prompt, apiKey)
      default:
        console.warn('Unknown provider, returning raw melody')
        return rawNotes
    }
  } catch (err) {
    console.error(`AI cleaning failed with ${provider}:`, err)
    return rawNotes
  }
}

async function callClaude(prompt, apiKey) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1536,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) throw new Error(`Claude API error: ${response.status}`)
  const data = await response.json()
  return parseAIResponse(data.content[0]?.text)
}

async function callGemini(prompt, apiKey) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    }),
  })

  if (!response.ok) throw new Error(`Gemini API error: ${response.status}`)
  const data = await response.json()
  return parseAIResponse(data.candidates[0]?.content?.parts[0]?.text)
}

async function callOpenAI(prompt, apiKey) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      // We don't use json_object because we want a potential array, 
      // and our parseAIResponse is robust enough to handle markdown or root objects.
    }),
  })

  if (!response.ok) throw new Error(`OpenAI API error: ${response.status}`)
  const data = await response.json()
  return parseAIResponse(data.choices[0].message.content)
}

export function parseAIResponse(text) {
  try {
    // 1. Try to find an array first
    const arrayMatch = text.match(/\[[\s\S]*\]/)
    if (arrayMatch) {
      const data = JSON.parse(arrayMatch[0])
      return processNotesArray(data)
    }

    // 2. Try to find an object and look for notes/melody
    const objectMatch = text.match(/\{[\s\S]*\}/)
    if (objectMatch) {
      const data = JSON.parse(objectMatch[0])
      const array = data.notes || data.melody || data.tracks?.[0]?.notes || (Array.isArray(data) ? data : null)
      if (array) return processNotesArray(array)
    }

    // 3. Last ditch attempt: just parse the whole thing
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) return processNotesArray(parsed)
    if (typeof parsed === 'object') {
      const array = parsed.notes || parsed.melody || (Object.values(parsed).find(v => Array.isArray(v)))
      if (array) return processNotesArray(array)
    }

    return []
  } catch (e) {
    console.error('Failed to parse AI JSON response:', e)
    return []
  }
}

function processNotesArray(array) {
  if (!Array.isArray(array)) return []
  return array.map(n => ({
    ...n,
    // Ensure all numeric values are correct
    startTime: parseFloat(n.startTime || 0),
    duration: parseFloat(n.duration || 0),
    endTime: (parseFloat(n.startTime || 0)) + (parseFloat(n.duration || 0)),
    midi: parseInt(n.midi) || 0
  }))
}

export async function recommendAccompaniment(melody, chords, bpm, styleId, options = {}, provider = 'claude', keys = {}) {
  const apiKey = keys[provider]
  if (!apiKey) throw new Error(`${provider} API key not set`)

  const { drumIntensity, drumComplexity, bassIntensity, bassComplexity } = options;

  const prompt = `You are a professional music producer. 
Based on this melody and chord progression, generate a matching drum and bass arrangement.

Session Context:
- BPM: ${bpm}
- Dominant Style: ${styleId}
- Chords: ${JSON.stringify(chords.map(c => ({ chord: c.chord, measure: c.measure })))}
- Melody Notes (subset): ${JSON.stringify(melody.slice(0, 20).map(n => ({ note: n.note, time: n.startTime.toFixed(2) })))}

Control Parameters (0.0 to 1.0):
DRUMS:
- Intensity: ${drumIntensity} (Higher means more ghost notes, harder hits, more aggressive)
- Complexity: ${drumComplexity} (Higher means more fills, syncopation, and rhythmic variations)

BASS:
- Intensity: ${bassIntensity} (Higher means more slap/attack and volume)
- Complexity: ${bassComplexity} (Higher means more melodic movement, passing tones, and riffs)

Requirement:
Return a JSON object with:
1. "drumPattern": A 2D array [8 rows][16 steps] of objects { active: boolean, velocity: number (0-1) }.
   Rows: 0:Kick, 1:Snare, 2:Closed HH, 3:Open HH, 4:Tom High, 5:Tom Mid, 6:Tom Low, 7:Crash.
2. "bassPattern": An array of objects { note: string, time: number (seconds), duration: string, velocity: number (0-1) }.

Return ONLY the raw JSON object.`

  try {
    let rawText = ''
    switch (provider) {
      case 'claude':
        const cRes = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 2048,
            messages: [{ role: 'user', content: prompt }],
          }),
        })
        if (!cRes.ok) {
          const errorData = await cRes.json().catch(() => ({}));
          throw new Error(`Claude API Error (${cRes.status}): ${errorData.error?.message || cRes.statusText}`);
        }
        const cData = await cRes.json()
        rawText = cData.content?.[0]?.text || ''
        break

      case 'gemini':
        const gRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
          }),
        })
        if (!gRes.ok) {
          const errorData = await gRes.json().catch(() => ({}));
          throw new Error(`Gemini API Error (${gRes.status}): ${errorData.error?.message || gRes.statusText}`);
        }
        const gData = await gRes.json()
        rawText = gData.candidates?.[0]?.content?.parts?.[0]?.text || ''
        break

      case 'openai':
        const oRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: "json_object" }
          }),
        })
        if (!oRes.ok) {
          const errorData = await oRes.json().catch(() => ({}));
          throw new Error(`OpenAI API Error (${oRes.status}): ${errorData.error?.message || oRes.statusText}`);
        }
        const oData = await oRes.json()
        rawText = oData.choices?.[0]?.message?.content || ''
        break
    }

    const match = rawText.match(/\{[\s\S]*\}/)
    if (!match) {
      console.error('AI Response does not contain JSON:', rawText)
      throw new Error('AI response was not a valid musical pattern. Try again.')
    }

    let parsed
    try {
      parsed = JSON.parse(match[0])
    } catch (e) {
      console.error('Failed to parse AI JSON:', match[0])
      throw new Error('AI returned malformed data.')
    }

    return {
      drumPattern: (parsed.drumPattern || []).map(row =>
        Array.isArray(row) ? row.map(step => ({
          active: !!(step?.active || (typeof step === 'boolean' && step)),
          velocity: parseFloat(step?.velocity || 0.8)
        })) : []
      ),
      bassPattern: (parsed.bassPattern || []).map(p => ({
        ...p,
        time: parseFloat(p.time) || 0,
        velocity: parseFloat(p?.velocity || 0.7)
      }))
    }
  } catch (err) {
    console.warn('AI Accompaniment generation failed, falling back to local engine:', err)
    return generateLocalAccompaniment(melody, chords, bpm, styleId)
  }
}

/**
 * Local Fallback Engine - Generates musical patterns without API calls.
 */
export function generateLocalAccompaniment(melody, chords, bpm, styleId, options = {}) {
  console.log('LocalEngine: Generating patterns for style:', styleId);

  // Use existing algorithmic generators with options (intensity, complexity)
  const drumPattern = generateDrumPattern(styleId, options);
  const bassPattern = generateBassLine(chords, bpm, styleId, options);

  return { drumPattern, bassPattern };
}
