// Mock webhook service to simulate Hasura Action + n8n workflow
// This replaces the actual GraphQL mutation when in demo mode

const MOCK_WEBHOOK_URL = 'http://localhost:5000/webhook/chatbot'

export const mockSendMessageToBot = async (chatId, message, userToken = 'mock-token') => {
  try {
    const response = await fetch(MOCK_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: {
          chatId: chatId,
          message: message
        },
        session_variables: {
          'x-hasura-user-id': 'mock-user-id'
        },
        headers: {
          authorization: `Bearer ${userToken}`
        }
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Mock webhook error:', error)
    return {
      success: false,
      message: 'Failed to connect to mock webhook',
      response: 'Sorry, I encountered an error. Please try again.'
    }
  }
}

// Test function to check if the mock webhook is available
export const testMockWebhook = async () => {
  try {
    const response = await fetch('http://localhost:5000/webhook/test')
    if (response.ok) {
      const data = await response.json()
      return data.status === 'ok'
    }
    return false
  } catch (error) {
    console.error('Mock webhook test failed:', error)
    return false
  }
}

