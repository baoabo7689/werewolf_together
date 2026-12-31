import { useEffect, useState } from 'react';
import { chatHistoryLimit, type ChatMessage, type PlayerSession } from '@ww/shared';
import { socket } from './socket';

export function useChat(session: PlayerSession): ChatMessage[] {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const addMessage = (message: ChatMessage) =>
      setMessages((current) => [...current, message].slice(-chatHistoryLimit));
    const removeMessage = (messageId: string) =>
      setMessages((current) => current.filter((message) => message.id !== messageId));
    socket.on('chatMessage', addMessage);
    socket.on('chatMessageRemoved', removeMessage);
    socket.emit('loadChat', setMessages);
    return () => {
      socket.off('chatMessage', addMessage);
      socket.off('chatMessageRemoved', removeMessage);
    };
  }, [session]);

  return messages;
}
