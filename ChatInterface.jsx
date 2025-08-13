import { useState, useEffect } from 'react'
import { useQuery, useMutation, useSubscription } from '@apollo/client'
import { useSignOut, useUserData, useAccessToken } from '@nhost/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { LogOut, Send, Plus, Loader2, Wifi, WifiOff } from 'lucide-react'
import { 
  GET_CHATS, 
  GET_CHAT_MESSAGES, 
  CREATE_CHAT, 
  INSERT_MESSAGE,
  SUBSCRIBE_TO_CHAT_MESSAGES,
  SEND_MESSAGE_TO_BOT
} from '../graphql/operations'
import { updateApolloClientAuth } from '../lib/apollo'
import { mockSendMessageToBot, testMockWebhook } from '../lib/mockWebhook'

export function ChatInterface() {
  const [message, setMessage] = useState('')
  const [activeChat, setActiveChat] = useState(null)
  const [isDemo, setIsDemo] = useState(true) // Demo mode when Hasura is not connected
  const [isWebhookAvailable, setIsWebhookAvailable] = useState(false)
  const [isSending, setIsSending] = useState(false)
  
  const { signOut } = useSignOut()
  const user = useUserData()
  const accessToken = useAccessToken()

  // Update Apollo Client auth when token changes
  useEffect(() => {
    updateApolloClientAuth(accessToken)
  }, [accessToken])

  // Test webhook availability on component mount
  useEffect(() => {
    const checkWebhook = async () => {
      const available = await testMockWebhook()
      setIsWebhookAvailable(available)
    }
    checkWebhook()
  }, [])

  // GraphQL operations (will work when Hasura is connected)
  const { data: chatsData, loading: chatsLoading, error: chatsError } = useQuery(GET_CHATS, {
    skip: isDemo, // Skip when in demo mode
    errorPolicy: 'all'
  })

  const { data: messagesData, loading: messagesLoading } = useQuery(GET_CHAT_MESSAGES, {
    variables: { chatId: activeChat },
    skip: !activeChat || isDemo,
    errorPolicy: 'all'
  })

  const [createChat] = useMutation(CREATE_CHAT, {
    refetchQueries: [GET_CHATS],
    errorPolicy: 'all'
  })

  const [insertMessage] = useMutation(INSERT_MESSAGE, {
    refetchQueries: [GET_CHAT_MESSAGES],
    errorPolicy: 'all'
  })

  const [sendMessageToBot] = useMutation(SEND_MESSAGE_TO_BOT, {
    errorPolicy: 'all'
  })

  // Subscribe to real-time messages (when Hasura is connected)
  useSubscription(SUBSCRIBE_TO_CHAT_MESSAGES, {
    variables: { chatId: activeChat },
    skip: !activeChat || isDemo,
    errorPolicy: 'all'
  })

  // Demo data for when Hasura is not connected
  const [demoChats, setDemoChats] = useState([])
  const [demoMessages, setDemoMessages] = useState([])

  const chats = isDemo ? demoChats : (chatsData?.chats || [])
  const messages = isDemo ? demoMessages : (messagesData?.messages || [])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!message.trim() || !activeChat || isSending) return

    const messageContent = message.trim()
    setMessage('')
    setIsSending(true)

    if (isDemo) {
      // Demo mode - use local state and mock webhook
      const newMessage = {
        id: Date.now(),
        content: messageContent,
        sender: 'user',
        created_at: new Date().toISOString()
      }
      
      setDemoMessages(prev => [...prev, newMessage])

      if (isWebhookAvailable) {
        // Use mock webhook for realistic simulation
        try {
          const result = await mockSendMessageToBot(activeChat, messageContent)
          
          if (result.success) {
            const botMessage = {
              id: Date.now() + 1,
              content: result.response,
              sender: 'bot',
              created_at: new Date().toISOString()
            }
            setDemoMessages(prev => [...prev, botMessage])
          } else {
            const errorMessage = {
              id: Date.now() + 1,
              content: `Error: ${result.message}`,
              sender: 'bot',
              created_at: new Date().toISOString()
            }
            setDemoMessages(prev => [...prev, errorMessage])
          }
        } catch (error) {
          const errorMessage = {
            id: Date.now() + 1,
            content: 'Sorry, I encountered an error connecting to the webhook service.',
            sender: 'bot',
            created_at: new Date().toISOString()
          }
          setDemoMessages(prev => [...prev, errorMessage])
        }
      } else {
        // Fallback to simple mock response
        setTimeout(() => {
          const botMessage = {
            id: Date.now() + 1,
            content: 'This is a demo response. Start the mock webhook server for realistic simulation.',
            sender: 'bot',
            created_at: new Date().toISOString()
          }
          setDemoMessages(prev => [...prev, botMessage])
        }, 1000)
      }
    } else {
      // Real mode - use GraphQL
      try {
        // Insert user message
        await insertMessage({
          variables: {
            chatId: activeChat,
            content: messageContent,
            sender: 'user'
          }
        })

        // Send to chatbot via Hasura Action
        await sendMessageToBot({
          variables: {
            chatId: activeChat,
            message: messageContent
          }
        })
      } catch (error) {
        console.error('Error sending message:', error)
      }
    }
    
    setIsSending(false)
  }

  const handleNewChat = async () => {
    const chatTitle = `Chat ${chats.length + 1}`

    if (isDemo) {
      // Demo mode
      const newChat = {
        id: Date.now(),
        title: chatTitle,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      setDemoChats(prev => [...prev, newChat])
      setActiveChat(newChat.id)
      setDemoMessages([])
    } else {
      // Real mode
      try {
        const result = await createChat({
          variables: { title: chatTitle }
        })
        if (result.data?.insert_chats_one) {
          setActiveChat(result.data.insert_chats_one.id)
        }
      } catch (error) {
        console.error('Error creating chat:', error)
      }
    }
  }

  const toggleMode = () => {
    setIsDemo(!isDemo)
    setActiveChat(null)
    setDemoMessages([])
  }

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold">AI Chatbot</h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="text-gray-500 hover:text-gray-700"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Mode Toggle */}
          <div className="mb-4">
            <Button
              variant={isDemo ? "secondary" : "outline"}
              size="sm"
              onClick={toggleMode}
              className="w-full text-xs"
            >
              {isDemo ? "Demo Mode" : "GraphQL Mode"}
            </Button>
          </div>

          {/* Webhook Status */}
          {isDemo && (
            <div className="mb-4 flex items-center space-x-2 text-xs">
              {isWebhookAvailable ? (
                <>
                  <Wifi className="h-3 w-3 text-green-500" />
                  <span className="text-green-600">Webhook Connected</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 text-orange-500" />
                  <span className="text-orange-600">Webhook Offline</span>
                </>
              )}
            </div>
          )}

          <Button onClick={handleNewChat} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            New Chat
          </Button>
        </div>
        
        {/* Error Display */}
        {chatsError && !isDemo && (
          <div className="p-4">
            <Alert variant="destructive">
              <AlertDescription className="text-xs">
                GraphQL Error: {chatsError.message}
              </AlertDescription>
            </Alert>
          </div>
        )}
        
        <ScrollArea className="flex-1 p-4">
          {chatsLoading && !isDemo ? (
            <div className="flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-2">
              {chats.map((chat) => (
                <Card
                  key={chat.id}
                  className={`cursor-pointer transition-colors ${
                    activeChat === chat.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => {
                    setActiveChat(chat.id)
                    if (isDemo) {
                      setDemoMessages([])
                    }
                  }}
                >
                  <CardContent className="p-3">
                    <p className="font-medium text-sm">{chat.title}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(chat.created_at).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
        
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarFallback>
                {user?.email?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.email || 'User'}
              </p>
              <p className="text-xs text-gray-500">
                {isDemo ? 'Demo Mode' : 'Connected'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeChat ? (
          <>
            <div className="p-4 border-b border-gray-200 bg-white">
              <h2 className="text-lg font-semibold">
                {chats.find(c => c.id === activeChat)?.title || 'Chat'}
              </h2>
              {isDemo && (
                <p className="text-sm text-gray-500">
                  Demo mode - {isWebhookAvailable ? 'Connected to mock webhook' : 'Using fallback responses'}
                </p>
              )}
            </div>
            
            <ScrollArea className="flex-1 p-4">
              {messagesLoading && !isDemo ? (
                <div className="flex justify-center">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          msg.sender === 'user'
                            ? 'bg-blue-500 text-white'
                            : 'bg-white border border-gray-200'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className={`text-xs mt-1 ${
                          msg.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {new Date(msg.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isSending && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>
            
            <div className="p-4 border-t border-gray-200 bg-white">
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1"
                  disabled={isSending}
                />
                <Button type="submit" disabled={!message.trim() || isSending}>
                  {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Welcome to AI Chatbot
              </h2>
              <p className="text-gray-500 mb-4">
                Create a new chat to get started
              </p>
              <Button onClick={handleNewChat}>
                <Plus className="h-4 w-4 mr-2" />
                Start New Chat
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

