import pool from './src/config/db'
import * as dotenv from 'dotenv'
dotenv.config()

async function migrate() {
    const client = await pool.connect()
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS message_reactions (
                id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
                user_id    UUID NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
                emoji      VARCHAR(10) NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                UNIQUE(message_id, user_id, emoji)
            );

            CREATE INDEX IF NOT EXISTS idx_reactions_message ON message_reactions(message_id);
            CREATE INDEX IF NOT EXISTS idx_reactions_user    ON message_reactions(user_id);
        `)
        console.log('✅ message_reactions table created!')
    } finally {
        client.release()
        await pool.end()
    }
}

migrate().catch(console.error)
