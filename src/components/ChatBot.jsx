import React, { useState, useCallback, useRef } from 'react';
import axios from 'axios';
import { Box, Typography, TextField, Button, CircularProgress } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';

const api_key = import.meta.env.VITE_OPENAI_KEY;

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const lastRequestTime = useRef(0);
  const requestCount = useRef(0);

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleSendMessage = useCallback(async () => {
    if (!input.trim()) return;

    const now = Date.now();
    if (now - lastRequestTime.current < 1000) {
      setIsRateLimited(true);
      await delay(1000 - (now - lastRequestTime.current));
      setIsRateLimited(false);
    }

    if (requestCount.current >= 3) {
      setIsRateLimited(true);
      await delay(60000 - (now - lastRequestTime.current));
      requestCount.current = 0;
      setIsRateLimited(false);
    }

    lastRequestTime.current = Date.now();
    requestCount.current += 1;

    const newMessages = [...messages, { text: input, sender: 'user' }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    const makeRequest = async (retryCount = 0) => {
      try {
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content:
                  "You are a helpful assistant. Provide detailed, informative responses to the user's questions or topics.",
              },
              {
                role: 'user',
                content: input,
              },
            ],
            max_tokens: 500,
          },
          {
            headers: {
              Authorization: `Bearer ${api_key}`,
              'Content-Type': 'application/json',
            },
          }
        );

        const botMessage = response.data.choices[0].message.content.trim();
        setMessages((prevMessages) => [
          ...prevMessages,
          { text: botMessage, sender: 'bot' },
        ]);
      } catch (error) {
        console.error('Error fetching AI response:', error);

        const is429 = error.response?.status === 429;
        if (is429 && retryCount < 3) {
          const waitTime = Math.pow(2, retryCount) * 1000;
          setIsRateLimited(true);
          await delay(waitTime);
          setIsRateLimited(false);
          return makeRequest(retryCount + 1);
        }

        const errorMessage = is429
          ? 'Rate limit exceeded. Please wait a moment before trying again.'
          : 'Sorry, I encountered an error. Please try again.';
        setMessages((prevMessages) => [
          ...prevMessages,
          { text: errorMessage, sender: 'bot' },
        ]);
      }
    };

    await makeRequest();
    setIsLoading(false);
  }, [input, messages]);

  const formatBotMessage = (text) => {
    const lines = text.split('\n').filter(Boolean);
    const elements = [];
    let currentList = [];

    const parseInlineBold = (line, index) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g); // Split while keeping the bold parts
      return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={`${index}-${i}`}>{part.slice(2, -2)}</strong>;
        }
        return <span key={`${index}-${i}`}>{part}</span>;
      });
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();

      if (/^\d+\.\s/.test(trimmed)) {
        currentList.push(
          <li key={`li-${index}`}>{parseInlineBold(trimmed.replace(/^\d+\.\s/, ''), index)}</li>
        );
      } else {
        if (currentList.length) {
          elements.push(
            <ol className="list-decimal list-inside pl-4 mb-2" key={`list-${index}`}>
              {currentList}
            </ol>
          );
          currentList = [];
        }

        elements.push(
          <p className="mb-2" key={`p-${index}`}>
            {parseInlineBold(trimmed, index)}
          </p>
        );
      }
    });

    if (currentList.length) {
      elements.push(
        <ol className="list-decimal list-inside pl-4 mb-2" key="list-end">
          {currentList}
        </ol>
      );
    }

    return elements;
  };

  return (
    <Box className="flex flex-col h-full max-h-screen p-3 lg:p-6 bg-gray-100 rounded-xl shadow-md">
      <span className="mb-4 text-center text-blue-600 font-semibold text-2xl lg:text-3xl">
        Open VAI Chatbot
      </span>

      <div className="flex-1 overflow-y-auto p-3 lg:p-4 bg-white rounded-lg shadow-inner space-y-3 max-h-[70vh]">
        {messages.map((message, index) => (
          <Box key={index} className={`flex w-full ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {/* <div className={`px-4 py-2 w-auto max-w-[80%] break-words ${message.sender === 'user' ? 'bg-blue-500 text-white rounded-tr-md rounded-tl-md rounded-bl-md' : 'bg-gray-200 text-gray-900 rounded-tl-md rounded-tr-md rounded-br-md'}`}>
              {message.text}
            </div> */}

            <div className={`px-2 lg:px-4 py-2 w-auto max-w-[80%] break-words ${message.sender === 'user' ? 'bg-blue-500 text-white rounded-tr-md rounded-tl-md rounded-bl-md' : 'bg-gray-200 text-gray-900 rounded-tl-md rounded-tr-md rounded-br-md prose prose-sm'}`}>
              {message.sender === 'bot' ? formatBotMessage(message.text) : message.text}
            </div>
          </Box>
        ))}
        {isLoading && (
          <Box className="flex justify-center">
            <CircularProgress size={24} />
          </Box>
        )}
        {isRateLimited && (
          <Typography variant="body2" className="text-center text-yellow-600">
            Rate limit reached. Please wait...
          </Typography>
        )}
      </div>

      <Box className="flex items-center gap-2 mt-4">
        <TextField variant="outlined" fullWidth placeholder="Type your message..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} />
        <Button color="primary" variant="contained" size="large" onClick={handleSendMessage} disabled={isLoading || isRateLimited}>
          <SendIcon />
        </Button>
      </Box>
    </Box>
  );
};

export default Chatbot;
