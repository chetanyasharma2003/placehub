import Anthropic from '@anthropic-ai/sdk';
import config from '../config/env.js';

const client = new Anthropic({
  apiKey: config.CLAUDE_API_KEY,
});

class AIService {
  async generateExperienceSummary(experiences) {
    // Format experiences for AI analysis
    const experienceTexts = experiences
      .map(
        (exp) =>
          `Company: ${exp.companyId?.name}, Role: ${exp.role}, Outcome: ${exp.outcome}, ` +
          `Difficulty: ${exp.difficulty}/5, Topics: ${exp.rounds?.flatMap((r) => r.codingQuestions?.map((q) => q.topic) || []).join(', ')}`
      )
      .join('\n');

    const prompt = `
Analyze these interview experiences and provide a concise summary:

${experienceTexts}

Provide:
1. Most common interview topics (top 5)
2. Overall difficulty level assessment
3. Most frequent interview rounds
4. Key tips for success
5. Recommended preparation time

Keep the summary under 500 words and actionable.
    `;

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    });

    return message.content[0].type === 'text' ? message.content[0].text : '';
  }

  async improveWriting(text) {
    const prompt = `
You are an editor. Improve this interview experience submission for grammar, clarity, and completeness without changing the author's voice:

"${text}"

Respond with only the improved text, no explanations.
    `;

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });

    return message.content[0].type === 'text' ? message.content[0].text : text;
  }

  async generateCompanyInsights(experiences, companyName) {
    const prompt = `
Based on these interview experiences for ${companyName}, generate 3-5 key insights:

${experiences.map((e) => `- ${e.role} (${e.outcome}): ${e.difficulty}/5 difficulty`).join('\n')}

Provide actionable insights in 2-3 sentences each.
    `;

    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    });

    return message.content[0].type === 'text' ? message.content[0].text : '';
  }
}

export default new AIService();
