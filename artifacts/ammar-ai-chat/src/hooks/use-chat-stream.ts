import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetConversationQueryKey, getListConversationsQueryKey, getListMessagesQueryKey, Message, MessageRole } from '@workspace/api-client-react';

export function useChatStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const queryClient = useQueryClient();

  const sendMessage = useCallback(
    async ({
      conversationId,
      content,
      onChunk,
      onDone,
      onError,
    }: {
      conversationId: number;
      content: string;
      onChunk: (chunk: string) => void;
      onDone: () => void;
      onError: (err: any) => void;
    }) => {
      setIsStreaming(true);
      try {
        const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '');
        const response = await fetch(`${baseUrl}/api/chat/conversations/${conversationId}/messages`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ content }),
        });

        if (!response.ok) {
          throw new Error('Failed to send message');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder('utf-8');

        if (!reader) {
          throw new Error('Response body is not readable');
        }

        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (!dataStr) continue;

              try {
                const data = JSON.parse(dataStr);
                if (data.done) {
                  // Stream finished
                } else if (data.content) {
                  onChunk(data.content);
                }
              } catch (e) {
                console.error('Failed to parse SSE data', e, dataStr);
              }
            }
          }
        }

        // Invalidate queries to refresh full message history and conversation list (to update 'updatedAt')
        queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey(conversationId) });
        queryClient.invalidateQueries({ queryKey: getListConversationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetConversationQueryKey(conversationId) });

        onDone();
      } catch (err) {
        onError(err);
      } finally {
        setIsStreaming(false);
      }
    },
    [queryClient]
  );

  return {
    sendMessage,
    isStreaming,
  };
}
