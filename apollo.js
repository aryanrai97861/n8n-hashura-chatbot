import { ApolloClient, InMemoryCache, createHttpLink, split } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { getMainDefinition } from '@apollo/client/utilities'
import { createClient } from 'graphql-ws'

// HTTP link for queries and mutations
const httpLink = createHttpLink({
  uri: 'https://your-hasura-endpoint.nhost.run/v1/graphql', // Replace with your Hasura endpoint
})

// WebSocket link for subscriptions
const wsLink = new GraphQLWsLink(
  createClient({
    url: 'wss://your-hasura-endpoint.nhost.run/v1/graphql', // Replace with your Hasura WebSocket endpoint
    connectionParams: () => {
      const token = localStorage.getItem('nhostAccessToken')
      return {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      }
    },
  })
)

// Auth link to add authentication headers
const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('nhostAccessToken')
  
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  }
})

// Split link to route queries/mutations to HTTP and subscriptions to WebSocket
const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query)
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    )
  },
  wsLink,
  authLink.concat(httpLink)
)

// Create Apollo Client
export const apolloClient = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
    },
    query: {
      errorPolicy: 'all',
    },
  },
})

// Function to update the client with new authentication token
export const updateApolloClientAuth = (token) => {
  if (token) {
    localStorage.setItem('nhostAccessToken', token)
  } else {
    localStorage.removeItem('nhostAccessToken')
  }
  
  // Reset the Apollo Client cache to ensure fresh data with new auth
  apolloClient.resetStore()
}

