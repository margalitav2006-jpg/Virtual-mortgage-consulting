import React, { useState, useEffect, useRef } from 'react';
import Logo from './Logo';
export default function ChatWindow({ currentUserId, receiverId, receiverName, onClose }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  const fetchChatHistory = async () => {
    // וודא שאכן יש ערכים לפני הקריאה
    if (!currentUserId || !receiverId) return;

    try {
      const response = await fetch(`http://127.0.0.1:5000/api/get_chat_history?user1=${currentUserId}&user2=${receiverId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      console.error("Error fetching chat:", error);
    }
  };

  useEffect(() => {
    fetchChatHistory();
    const interval = setInterval(fetchChatHistory, 3000);
    return () => clearInterval(interval);
  }, [currentUserId, receiverId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const response = await fetch('http://127.0.0.1:5000/api/send_message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUserId,
          receiverId: receiverId, // כאן אתה שולח למי ההודעה
          message: newMessage.trim()
        })
      });

      if (response.ok) {
        setNewMessage('');
        fetchChatHistory();
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div style={styles.chatContainer}>
      <div style={styles.chatHeader}>
        <span style={styles.headerTitle}>שיחה עם: {receiverName}</span>
        {onClose && <button onClick={onClose} style={styles.closeButton}>✕</button>}
      </div>

      <div style={styles.messagesArea}>
        {messages.length === 0 ? (
          <div style={styles.emptyState}>אין הודעות בשיחה זו. התחילו לכתוב! ✨</div>
        ) : (
          messages.map((msg, index) => {
            const sId = String(msg.senderId || msg.sender_id || msg.sender);
            const myId = String(currentUserId);
            const isMe = sId === myId;

            return (
              <div key={msg.id || index} style={{ ...styles.messageRow, justifyContent: isMe ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  ...styles.messageBubble,
                  backgroundColor: isMe ? '#4f46e5' : '#e2e8f0',
                  color: isMe ? '#ffffff' : '#0f172a',
                  borderRadius: isMe ? '16px 16px 0px 16px' : '16px 16px 16px 0px',
                }}>
                  {msg.message}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} style={styles.inputArea}>
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="הקלד/י הודעה..."
          style={styles.chatInput}
        />
        <button type="submit" style={styles.sendButton}>שלח</button>
      </form>
    </div>
  );
}

const styles = {
  chatContainer: { display: 'flex', flexDirection: 'column', width: '340px', height: '420px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 8px 20px rgba(0,0,0,0.15)', border: '1px solid #e2e8f0', position: 'fixed', bottom: '20px', left: '20px', zIndex: 9999 },
  chatHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a', padding: '10px 14px', color: '#fff', borderRadius: '12px 12px 0 0' },
  headerTitle: { fontWeight: '700', fontSize: '14px' },
  closeButton: { background: 'none', border: 'none', color: '#fff', fontSize: '16px', cursor: 'pointer' },
  messagesArea: { flex: 1, padding: '14px', overflowY: 'auto', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '10px' },
  emptyState: { textAlign: 'center', color: '#94a3b8', fontSize: '13px', marginTop: '30px' },
  messageRow: { display: 'flex', width: '100%' },
  messageBubble: { maxWidth: '80%', padding: '8px 12px', fontSize: '14px' },
  inputArea: { display: 'flex', borderTop: '1px solid #e2e8f0', padding: '8px', backgroundColor: '#fff', borderRadius: '0 0 12px 12px' },
  chatInput: { flex: 1, border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px', fontSize: '13px', outline: 'none' },
  sendButton: { backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', marginRight: '6px' }
};