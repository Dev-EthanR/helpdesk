import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export async function summarizeTicket(
  subject: string,
  body: string,
  messages: Array<{ body: string; senderType: 'agent' | 'customer' }>,
): Promise<string> {
  const thread = messages
    .map((m) => `${m.senderType === 'agent' ? 'Agent' : 'Customer'}: ${m.body}`)
    .join('\n\n')

  const { text } = await generateText({
    model: openai('gpt-5-nano'),
    system:
      "You are a customer support assistant. Summarize the following support ticket and conversation in 2-3 concise sentences. Focus on the customer's issue and the current status.",
    prompt: `Subject: ${subject}\n\nOriginal message:\n${body}${thread ? `\n\nConversation:\n${thread}` : ''}`,
  })
  return text
}

export async function polishReply(body: string, agentName: string, customerName: string): Promise<string> {
  const { text } = await generateText({
    model: openai('gpt-5-nano'),
    system:
      `You are a professional customer support editor. Improve the given reply to be more professional, clear, and empathetic. Address the customer by their name (${customerName}). Return only the improved reply text with no additional commentary or signature.`,
    prompt: body,
  })
  return `${text}\n\n— ${agentName}\nhttps://helpdesk.com`
}
