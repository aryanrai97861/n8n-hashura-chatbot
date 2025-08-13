# n8n Chatbot Workflow Setup Guide

## Prerequisites

1. **n8n Instance**: You need a running n8n instance (cloud or self-hosted)
2. **OpenRouter API Key**: Sign up at https://openrouter.ai and get your API key
3. **Hasura Endpoint**: Your Hasura GraphQL endpoint from Nhost

## Step 1: Import the Workflow

1. Open your n8n instance
2. Go to Workflows
3. Click "Import from File" or "Import from URL"
4. Upload the `chatbot-workflow.json` file
5. The workflow will be imported with all nodes configured

## Step 2: Configure Credentials

### OpenRouter API Credential
1. Go to Credentials in n8n
2. Create a new credential of type "HTTP Header Auth"
3. Name it "OpenRouter API Key"
4. Set the credential with:
   - Name: `Authorization`
   - Value: `Bearer YOUR_OPENROUTER_API_KEY`

### Hasura Admin Credential (Optional)
1. Create another HTTP Header Auth credential
2. Name it "Hasura Admin"
3. Set the credential with:
   - Name: `X-Hasura-Admin-Secret`
   - Value: `YOUR_HASURA_ADMIN_SECRET`

## Step 3: Update Workflow Configuration

### Update Hasura Endpoints
Replace `https://your-hasura-endpoint.nhost.run/v1/graphql` in the following nodes:
- "Validate Chat Ownership"
- "Save Bot Response"

### Update OpenRouter Model (Optional)
In the "OpenRouter Request" node, you can change the model:
- Current: `meta-llama/llama-3.2-3b-instruct:free` (free model)
- Other options: `openai/gpt-3.5-turbo`, `anthropic/claude-3-haiku`, etc.

## Step 4: Activate the Workflow

1. Click "Activate" on the workflow
2. Copy the webhook URL from the "Webhook Trigger" node
3. The URL will look like: `https://your-n8n-instance.com/webhook/chatbot`

## Step 5: Configure Hasura Action

1. Open Hasura Console
2. Go to Actions tab
3. Create a new Action with the following configuration:

```graphql
type Mutation {
  sendMessage(chatId: uuid!, message: String!): SendMessageOutput
}

type SendMessageOutput {
  success: Boolean!
  message: String
  response: String
}
```

4. Set the webhook URL to your n8n webhook URL
5. Configure permissions for the `user` role

## Workflow Flow

1. **Webhook Trigger**: Receives the request from Hasura Action
2. **Auth Validation**: Checks if the request has valid authentication
3. **Validate Chat Ownership**: Queries Hasura to verify the user owns the chat
4. **Ownership Validation**: Compares the chat owner with the requesting user
5. **OpenRouter Request**: Sends the message to OpenRouter AI for processing
6. **Save Bot Response**: Saves the AI response back to the database
7. **Success Response**: Returns the response to Hasura Action

## Error Handling

The workflow includes comprehensive error handling:
- **401 Unauthorized**: Invalid or missing authentication
- **403 Forbidden**: User doesn't own the specified chat
- **500 Internal Error**: OpenRouter API or database errors

## Security Features

1. **Authentication Validation**: Every request must include valid JWT token
2. **Ownership Verification**: Users can only send messages to their own chats
3. **Rate Limiting**: Can be configured in n8n settings
4. **Secure Credentials**: API keys are stored securely in n8n credentials

## Testing the Workflow

1. Use the n8n webhook test feature
2. Send a POST request with the following payload:
```json
{
  "input": {
    "chatId": "your-chat-uuid",
    "message": "Hello, how are you?"
  },
  "session_variables": {
    "x-hasura-user-id": "your-user-uuid"
  },
  "headers": {
    "authorization": "Bearer your-jwt-token"
  }
}
```

## Monitoring and Logs

1. Check n8n execution logs for debugging
2. Monitor OpenRouter API usage and costs
3. Set up alerts for failed executions
4. Review Hasura logs for Action calls

## Scaling Considerations

1. **Rate Limiting**: Configure appropriate limits for OpenRouter API
2. **Caching**: Consider caching frequent responses
3. **Load Balancing**: Use multiple n8n instances for high traffic
4. **Database Optimization**: Index chat and message tables properly

