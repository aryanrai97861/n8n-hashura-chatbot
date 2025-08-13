# AI Chatbot Application

A comprehensive chatbot application built with React, Nhost Auth, Hasura GraphQL, and n8n workflow integration with OpenRouter AI.

## 🏗️ Architecture Overview

```
Frontend (React) → Nhost Auth → Hasura GraphQL → n8n Workflow → OpenRouter AI
                                      ↓
                              PostgreSQL Database
```

### Components

1. **Frontend**: React application with Tailwind CSS and shadcn/ui components
2. **Authentication**: Nhost Auth for email-based sign-up/sign-in
3. **Database**: PostgreSQL with Hasura GraphQL API
4. **Chatbot Integration**: n8n workflow calling OpenRouter AI
5. **Real-time Updates**: GraphQL subscriptions for live chat

## 🚀 Features

- ✅ Email-based authentication (sign-up/sign-in)
- ✅ Protected routes with authentication guards
- ✅ Real-time chat interface with multiple conversations
- ✅ GraphQL-only communication (no REST APIs)
- ✅ Row-Level Security (RLS) for data isolation
- ✅ Hasura Actions for secure chatbot integration
- ✅ n8n workflow for AI processing
- ✅ OpenRouter AI integration with free models
- ✅ Demo mode with mock webhook for testing
- ✅ Responsive design for desktop and mobile

## 📁 Project Structure

```
chatbot-app/
├── src/
│   ├── components/
│   │   ├── AuthForm.jsx          # Authentication form
│   │   ├── ChatInterface.jsx     # Main chat interface
│   │   └── ProtectedRoute.jsx    # Route protection
│   ├── graphql/
│   │   └── operations.js         # GraphQL queries/mutations
│   ├── lib/
│   │   ├── apollo.js            # Apollo Client config
│   │   ├── nhost.js             # Nhost configuration
│   │   └── mockWebhook.js       # Mock webhook service
│   └── App.jsx                  # Main application
├── database/
│   ├── schema.sql               # Database schema
│   ├── permissions.sql          # RLS policies
│   ├── hasura-config.yaml       # Hasura configuration
│   └── hasura-actions.yaml      # Actions configuration
├── n8n/
│   ├── chatbot-workflow.json    # n8n workflow
│   └── setup-guide.md           # n8n setup instructions
└── mock-n8n-webhook/            # Mock webhook server
    └── src/
        └── routes/
            └── webhook.py       # Mock webhook endpoints
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+ and pnpm
- Python 3.11+ (for mock webhook)
- Nhost account
- Hasura Cloud account (optional)
- n8n instance (cloud or self-hosted)
- OpenRouter API key

### 1. Frontend Setup

```bash
cd chatbot-app
pnpm install
pnpm run dev --host
```

### 2. Configure Nhost

1. Create a new Nhost project
2. Update `src/lib/nhost.js` with your subdomain and region
3. Configure authentication settings in Nhost dashboard

### 3. Database Setup

1. Apply the schema from `database/schema.sql`
2. Configure RLS policies from `database/permissions.sql`
3. Set up Hasura connection to your Nhost database

### 4. Hasura Configuration

1. Track the `chats` and `messages` tables
2. Configure relationships between tables
3. Set up permissions for the `user` role
4. Create the `sendMessage` action using `database/hasura-actions.yaml`

### 5. n8n Workflow

1. Import `n8n/chatbot-workflow.json` into your n8n instance
2. Configure OpenRouter API credentials
3. Update Hasura endpoints in the workflow
4. Activate the workflow and copy the webhook URL

### 6. Mock Webhook (for testing)

```bash
cd mock-n8n-webhook
source venv/bin/activate
pip install flask-cors
python src/main.py
```

## 🔧 Configuration

### Environment Variables

Create `.env` files with the following variables:

#### Frontend (.env)
```
VITE_NHOST_SUBDOMAIN=your-subdomain
VITE_NHOST_REGION=us-east-1
VITE_HASURA_ENDPOINT=https://your-hasura-endpoint.nhost.run/v1/graphql
```

#### n8n Workflow
- OpenRouter API Key
- Hasura Admin Secret
- Hasura GraphQL Endpoint

### Hasura Permissions

The application uses Row-Level Security with the following permissions:

#### Chats Table (user role)
- **Select**: `user_id = X-Hasura-User-Id`
- **Insert**: `user_id = X-Hasura-User-Id` (preset)
- **Update**: `user_id = X-Hasura-User-Id`
- **Delete**: `user_id = X-Hasura-User-Id`

#### Messages Table (user role)
- **Select**: `user_id = X-Hasura-User-Id`
- **Insert**: `user_id = X-Hasura-User-Id` (preset)
- **Update**: `user_id = X-Hasura-User-Id`
- **Delete**: `user_id = X-Hasura-User-Id`

## 🔄 Workflow Process

1. **User Authentication**: Sign in via Nhost Auth
2. **Create Chat**: GraphQL mutation creates new chat
3. **Send Message**: User message saved to database
4. **Hasura Action**: Triggers n8n webhook with message
5. **n8n Processing**:
   - Validates authentication
   - Checks chat ownership
   - Calls OpenRouter AI
   - Saves bot response to database
6. **Real-time Updates**: GraphQL subscription delivers response

## 🧪 Testing

### Demo Mode
The application includes a demo mode that works without external services:
- Toggle between Demo Mode and GraphQL Mode
- Mock webhook server simulates n8n workflow
- Realistic responses for testing

### Test Scenarios
1. Authentication flow (sign-up/sign-in)
2. Chat creation and management
3. Message sending and receiving
4. Real-time updates
5. Error handling
6. Permission validation

## 🚀 Deployment

### Frontend Deployment
```bash
cd chatbot-app
pnpm run build
# Deploy the dist/ folder to your hosting service
```

### Backend Services
- **Nhost**: Managed PostgreSQL and Auth
- **Hasura**: GraphQL API (can be self-hosted)
- **n8n**: Workflow automation (cloud or self-hosted)

### Production Considerations
- Set up proper environment variables
- Configure CORS settings
- Enable SSL/TLS
- Set up monitoring and logging
- Configure rate limiting
- Optimize database indexes

## 🔒 Security Features

- **Authentication**: JWT-based with Nhost
- **Authorization**: Row-Level Security in PostgreSQL
- **Data Isolation**: Users can only access their own data
- **API Security**: All external calls go through n8n
- **Input Validation**: Comprehensive validation in n8n workflow
- **Error Handling**: Graceful error responses

## 📊 Monitoring

### Key Metrics
- User authentication success rate
- Message processing latency
- OpenRouter API usage and costs
- Database query performance
- n8n workflow execution status

### Logging
- Frontend: Browser console and error tracking
- Backend: Hasura query logs
- Workflow: n8n execution logs
- Database: PostgreSQL query logs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the setup guides in each component directory
2. Review the n8n workflow configuration
3. Verify Hasura permissions and actions
4. Test with the mock webhook server first

## 🔮 Future Enhancements

- [ ] File upload support
- [ ] Voice message integration
- [ ] Multi-language support
- [ ] Advanced AI model selection
- [ ] Chat export functionality
- [ ] Team collaboration features
- [ ] Analytics dashboard
- [ ] Mobile app development

