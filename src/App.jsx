
import ollama from 'ollama/browser'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import React, { useState, useRef, useEffect } from 'react';
import { Input, Button, List, Avatar, Layout, Card, Typography } from 'antd';
import { SendOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons';
import './App.css';

const { Header, Content, Footer } = Layout;
const { TextArea } = Input;
const { Title, Text } = Typography;

const App = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: '你好！欢迎使用聊天应用。在这里你可以与我进行对话。',
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (inputValue.trim() === '') return;

    const newMessage = {
      id: messages.length + 1,
      text: inputValue,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages([...messages, newMessage]);
    setInputValue('');

    const message = { role: 'user', content: inputValue }
    // const response = await ollama.chat({
    //   model: 'deepseek-r1:1.5b',
    //   messages: [message],
    //   stream: true,
    // })
    // for await (const part of response) {
    //   const botResponse = {
    //     id: messages.length + 2,
    //     text: part.message.content,
    //     sender: 'bot',
    //     timestamp: new Date().toLocaleTimeString()
    //   };

    //   setMessages(prev => [...prev, botResponse]);
    // }
    const response = await ollama.chat({
      model: 'deepseek-r1:1.5b',
      messages: [message],
      stream: false,
    })


    const botResponse = {
      id: messages.length + 2,
      text: response.message.content,
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, botResponse]);

  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Layout className="layout">
      <Header className="header">
        <Title level={3} style={{ color: 'white', margin: 0 }}>
          Chat
        </Title>
      </Header>
      <Content className="content">
        <Card className="chat-card">
          <div className="messages-container">
            <List
              dataSource={messages}
              renderItem={item => (
                <List.Item className={`message-item ${item.sender}`}>
                  <div className="message-content">
                    <Avatar
                      icon={item.sender === 'user' ? <UserOutlined /> : <RobotOutlined />}
                      className={item.sender}
                    />
                    <div className="message-text">
                      <Text>{item.text}</Text>
                      <div className="timestamp">
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {item.timestamp}
                        </Text>
                      </div>
                    </div>
                  </div>
                </List.Item>
              )}
            />
            <div ref={messagesEndRef} />
          </div>
          <div className="input-container">
            <TextArea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPressEnter={handleKeyPress}
              placeholder="输入消息..."
              autoSize={{ minRows: 2, maxRows: 4 }}
              className="message-input"
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSend}
              className="send-button"
              disabled={inputValue.trim() === ''}
            >
              发送
            </Button>
          </div>
        </Card>
      </Content>
      <Footer className="footer">
        <Text type="secondary">© 2026</Text>
      </Footer>
    </Layout>
  );
};

export default App;