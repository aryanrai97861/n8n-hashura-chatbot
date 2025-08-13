-- Row-Level Security (RLS) Policies and Permissions
-- This ensures users can only access their own data

-- Enable RLS on chats table
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;

-- Enable RLS on messages table
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for chats table
-- Users can only see their own chats
CREATE POLICY "Users can view own chats" ON chats
    FOR SELECT USING (user_id = auth.uid());

-- Users can only insert chats for themselves
CREATE POLICY "Users can insert own chats" ON chats
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can only update their own chats
CREATE POLICY "Users can update own chats" ON chats
    FOR UPDATE USING (user_id = auth.uid());

-- Users can only delete their own chats
CREATE POLICY "Users can delete own chats" ON chats
    FOR DELETE USING (user_id = auth.uid());

-- RLS Policies for messages table
-- Users can only see messages from their own chats
CREATE POLICY "Users can view own messages" ON messages
    FOR SELECT USING (user_id = auth.uid());

-- Users can only insert messages for themselves
CREATE POLICY "Users can insert own messages" ON messages
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users can only update their own messages
CREATE POLICY "Users can update own messages" ON messages
    FOR UPDATE USING (user_id = auth.uid());

-- Users can only delete their own messages
CREATE POLICY "Users can delete own messages" ON messages
    FOR DELETE USING (user_id = auth.uid());

-- Grant permissions to the user role
-- These would be configured in Hasura Console

-- Chats table permissions for user role:
-- SELECT: user_id = X-Hasura-User-Id
-- INSERT: user_id = X-Hasura-User-Id (with preset)
-- UPDATE: user_id = X-Hasura-User-Id
-- DELETE: user_id = X-Hasura-User-Id

-- Messages table permissions for user role:
-- SELECT: user_id = X-Hasura-User-Id
-- INSERT: user_id = X-Hasura-User-Id (with preset)
-- UPDATE: user_id = X-Hasura-User-Id
-- DELETE: user_id = X-Hasura-User-Id

