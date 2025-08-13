import { gql } from '@apollo/client'

// Queries
export const GET_CHATS = gql`
  query GetChats {
    chats(order_by: { updated_at: desc }) {
      id
      title
      created_at
      updated_at
      messages(limit: 1, order_by: { created_at: desc }) {
        content
        sender
        created_at
      }
    }
  }
`

export const GET_CHAT_MESSAGES = gql`
  query GetChatMessages($chatId: uuid!) {
    messages(
      where: { chat_id: { _eq: $chatId } }
      order_by: { created_at: asc }
    ) {
      id
      content
      sender
      created_at
    }
  }
`

export const GET_CHAT_BY_ID = gql`
  query GetChatById($chatId: uuid!) {
    chats_by_pk(id: $chatId) {
      id
      title
      created_at
      updated_at
    }
  }
`

// Mutations
export const CREATE_CHAT = gql`
  mutation CreateChat($title: String!) {
    insert_chats_one(object: { title: $title }) {
      id
      title
      created_at
      updated_at
    }
  }
`

export const UPDATE_CHAT = gql`
  mutation UpdateChat($chatId: uuid!, $title: String!) {
    update_chats_by_pk(pk_columns: { id: $chatId }, _set: { title: $title }) {
      id
      title
      updated_at
    }
  }
`

export const DELETE_CHAT = gql`
  mutation DeleteChat($chatId: uuid!) {
    delete_chats_by_pk(id: $chatId) {
      id
    }
  }
`

export const INSERT_MESSAGE = gql`
  mutation InsertMessage($chatId: uuid!, $content: String!, $sender: String!) {
    insert_messages_one(
      object: { chat_id: $chatId, content: $content, sender: $sender }
    ) {
      id
      content
      sender
      created_at
    }
  }
`

export const UPDATE_MESSAGE = gql`
  mutation UpdateMessage($messageId: uuid!, $content: String!) {
    update_messages_by_pk(
      pk_columns: { id: $messageId }
      _set: { content: $content }
    ) {
      id
      content
      created_at
    }
  }
`

export const DELETE_MESSAGE = gql`
  mutation DeleteMessage($messageId: uuid!) {
    delete_messages_by_pk(id: $messageId) {
      id
    }
  }
`

// Subscriptions
export const SUBSCRIBE_TO_CHAT_MESSAGES = gql`
  subscription SubscribeToChatMessages($chatId: uuid!) {
    messages(
      where: { chat_id: { _eq: $chatId } }
      order_by: { created_at: asc }
    ) {
      id
      content
      sender
      created_at
    }
  }
`

export const SUBSCRIBE_TO_CHATS = gql`
  subscription SubscribeToChats {
    chats(order_by: { updated_at: desc }) {
      id
      title
      created_at
      updated_at
      messages(limit: 1, order_by: { created_at: desc }) {
        content
        sender
        created_at
      }
    }
  }
`

// Actions (for chatbot integration)
export const SEND_MESSAGE_TO_BOT = gql`
  mutation SendMessageToBot($chatId: uuid!, $message: String!) {
    sendMessage(chatId: $chatId, message: $message) {
      success
      message
      response
    }
  }
`

