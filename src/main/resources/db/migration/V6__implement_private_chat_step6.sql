ALTER TABLE conversations
    ADD COLUMN user_one_id BIGINT,
    ADD COLUMN user_two_id BIGINT;

UPDATE conversations conversation
SET user_one_id = participant_pair.user_one_id,
    user_two_id = participant_pair.user_two_id
FROM (
    SELECT conversation_id,
           min(user_id) AS user_one_id,
           max(user_id) AS user_two_id,
           count(*) AS participant_count
    FROM conversation_participants
    GROUP BY conversation_id
) participant_pair
WHERE conversation.id = participant_pair.conversation_id
  AND participant_pair.participant_count = 2;

ALTER TABLE conversations
    ALTER COLUMN user_one_id SET NOT NULL,
    ALTER COLUMN user_two_id SET NOT NULL,
    ADD CONSTRAINT fk_conversations_user_one_id FOREIGN KEY (user_one_id) REFERENCES users (id) ON DELETE RESTRICT,
    ADD CONSTRAINT fk_conversations_user_two_id FOREIGN KEY (user_two_id) REFERENCES users (id) ON DELETE RESTRICT,
    ADD CONSTRAINT ck_conversations_user_order CHECK (user_one_id < user_two_id),
    ADD CONSTRAINT uk_conversations_item_users UNIQUE (item_post_id, user_one_id, user_two_id);

ALTER TABLE messages
    ADD COLUMN read_at TIMESTAMP(6),
    ADD CONSTRAINT ck_messages_content_max_length CHECK (length(content) <= 2000);

CREATE INDEX idx_conversations_user_one_last_message
    ON conversations (user_one_id, last_message_at DESC);

CREATE INDEX idx_conversations_user_two_last_message
    ON conversations (user_two_id, last_message_at DESC);

CREATE INDEX idx_messages_conversation_sender_read
    ON messages (conversation_id, sender_user_id, read_at);
