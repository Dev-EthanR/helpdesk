import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export async function polishReply(body: string, agentName: string, customerName: string): Promise<string> {
  const { text } = await generateText({
    model: openai('gpt-5-nano'),
    system:
      `You are a professional customer support editor. Improve the given reply to be more professional, clear, and empathetic. Address the customer by their name (${customerName}). Return only the improved reply text with no additional commentary or signature.`,
    prompt: body,
  })
  return `${text}\n\n— ${agentName}\nhttps://helpdesk.com`
}
