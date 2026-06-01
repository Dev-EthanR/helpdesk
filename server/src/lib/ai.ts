import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { TicketCategory } from '../generated/prisma/enums'

const VALID_CATEGORIES = Object.values(TicketCategory)

export async function classifyTicket(ticket: { subject: string; body: string }): Promise<TicketCategory> {
  const { text } = await generateText({
    model: openai('gpt-5-nano'),
    system: `You are a customer support classifier. Classify the support ticket into exactly one of these categories:
- general_question: General inquiries, feedback, or questions not fitting other categories
- technical_question: Technical issues, bugs, errors, or how-to questions
- refund_request: Requests for refunds, returns, or billing disputes

Respond with only the category name, nothing else.`,
    prompt: `Subject: ${ticket.subject}\n\n${ticket.body}`,
  })

  const category = text.trim() as TicketCategory
  return VALID_CATEGORIES.includes(category) ? category : TicketCategory.general_question
}

export async function autoResolveTicket(
  ticket: { subject: string; body: string },
  customerName: string,
  knowledgeBase: string,
): Promise<{ reply: string } | null> {
  const { text } = await generateText({
    model: openai('gpt-5-nano'),
    system: `You are a customer support agent for Code With Mosh. Answer the customer's question using ONLY the information in the knowledge base below. If the knowledge base does not contain enough information to fully answer the question, respond with exactly: CANNOT_RESOLVE

When you can answer, format your reply as follows:
- Open with "Hi ${customerName}," on its own line
- Use a warm, professional, and customer-friendly tone
- Use clear language with proper grammar and punctuation
- Use line breaks and bullet points where they improve readability
- Close with a friendly sign-off line (e.g. "Let us know if there's anything else we can help with.")
- End with this signature exactly:

Best regards,
Code With Mosh Support

Knowledge base:
${knowledgeBase}`,
    prompt: `Subject: ${ticket.subject}\n\n${ticket.body}`,
  })

  const trimmed = text.trim()
  if (trimmed === 'CANNOT_RESOLVE') return null
  return { reply: trimmed }
}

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

export async function polishReply(body: string, customerName: string): Promise<string> {
  const { text } = await generateText({
    model: openai('gpt-5-nano'),
    system: `You are a professional customer support editor for Code With Mosh. Rewrite the given draft reply according to these rules:
- Open with "Hi ${customerName}," on its own line
- Use a warm, professional, and customer-friendly tone
- Use clear, concise language with proper grammar and punctuation
- Use line breaks and bullet points where they improve readability
- Close with a friendly sign-off line (e.g. "Let us know if there's anything else we can help with.")
- End with the following signature exactly as written:

Best regards,
Code With Mosh Support

Return only the finished reply. Do not add any commentary, notes, or metadata.`,
    prompt: body,
  })
  return text
}
