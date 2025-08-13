import { NhostProvider } from '@nhost/react'
import { ApolloProvider } from '@apollo/client'
import { nhost } from './lib/nhost'
import { apolloClient } from './lib/apollo'
import { ProtectedRoute } from './components/ProtectedRoute'
import { ChatInterface } from './components/ChatInterface'
import './App.css'

function App() {
  return (
    <NhostProvider nhost={nhost}>
      <ApolloProvider client={apolloClient}>
        <div className="App">
          <ProtectedRoute>
            <ChatInterface />
          </ProtectedRoute>
        </div>
      </ApolloProvider>
    </NhostProvider>
  )
}

export default App
