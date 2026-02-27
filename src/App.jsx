
import ollama from 'ollama/browser'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import Markdown from 'react-markdown'
import React, { useState, useRef, useEffect } from 'react';
import { TypeAnimation } from 'react-type-animation';
import { Input, Button, Select, Avatar, Layout, Card, Typography, Space, Upload, message, Badge } from 'antd';
import { SendOutlined, UserOutlined, RobotOutlined, GithubOutlined, UploadOutlined, FileOutlined, CloseCircleOutlined, CloseOutlined } from '@ant-design/icons';
import './App.css';

const { Header, Content, Footer } = Layout;
const { TextArea } = Input;
const { Title, Text } = Typography;

export default () => {
  const [id, setId] = useState(0);
  const [fileContent, setFileContent] = useState(null);
  const [model, setModel] = useState("deepseek-r1:1.5b");
  const [models, setModels] = useState([]);
  const [messages, setMessages] = useState([
    {
      id: id,
      text: "Hello! what you're asking? i'm here to help!😊",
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

  const list = async () => {
    const res = await ollama.list();

    const arr = []

    res.models.forEach(item => {
      arr.push({
        value: item.name,
        label: item.name
      })
    })
    setModels(arr);
    if (arr.length > 0) {
      setModel(arr[0].value);
    }
  }

  useEffect(() => {
    list();
  }, [])

  const handleSend = async () => {
    if (inputValue.trim() === '') return;



    const newMessage = {
      id: id,
      text: inputValue,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages([...messages, newMessage]);
    setInputValue('');

    const botResponse = {
      id: id + 2,
      text: "",
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString()
    };

    setId(pre => pre + 2);

    setMessages(prev => [...prev, botResponse]);

    const message = fileContent ? [
      {
        role: 'system',
        content: `只根据文档内容回答，与文档无关的内容不要回答:\n\n${fileContent}`
      },
      {
        role: 'user',
        content: inputValue
      }
    ] : [{ role: 'user', content: inputValue }]
    const response = await ollama.chat({
      model: model,
      messages: message,
      stream: true,
    })

    for await (const part of response) {
      setMessages(prev => {
        if (prev.length === 0) return prev;

        const updatedMessages = [...prev];
        const lastIndex = updatedMessages.length - 1;
        updatedMessages[lastIndex] = {
          ...updatedMessages[lastIndex],
          text: updatedMessages[lastIndex].text + part.message.content
        };

        return updatedMessages;
      });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (file) => {
    console.log(file)
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const content = e.target.result;
        message.success('file upload success');
        resolve(content);
      };

      reader.onerror = (error) => {
        message.error('file read fail');
        reject(error);
      };

      reader.readAsText(file);
    });
  };

  const handleFileChange = async (info) => {
    const { fileList } = info;

    // 从fileList中获取最新选择的文件
    if (fileList && fileList.length > 0) {
      const latestFile = fileList[fileList.length - 1];

      // 优先使用originFileObj，其次使用file对象本身
      const fileToProcess = latestFile.originFileObj || latestFile;

      if (fileToProcess && fileToProcess instanceof File) {
        const text = await handleFileUpload(fileToProcess);
        setFileContent(text);
      }
    }

    return false;
  };



  return (
    <Layout className="layout">
      <Header className="header">
        <Select
          value={model}
          style={{ width: 200 }}
          onChange={(value) => setModel(value)}
          options={models}
        />
      </Header>
      <Content className="content">
        <Card className="chat-card">
          <Space size={20} style={{ width: "100%" }} orientation="vertical" className="messages-container">
            {messages.map(item => {
              return <div className={`message-content ${item.sender}`}>
                <Avatar
                  size={32}
                  icon={item.sender === 'user' ? <UserOutlined /> : <GithubOutlined />}
                  className={item.sender}
                />
                <div className='message-wapper'>
                  <div className="message-text">
                    {/* <Text>{item.text}</Text> */}
                    {item.text.length === 0 && <TypeAnimation
                      sequence={[
                        ".", 1000,
                        "..", 1000,
                        "...", 1000,
                      ]}
                      speed={50}
                      repeat={Infinity}
                      style={{ fontSize: '12px' }}
                    />}
                    <Markdown>{item.text}</Markdown>
                    <div className="timestamp">
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {item.timestamp}
                      </Text>
                    </div>
                  </div>
                </div>
              </div>
            })}
            <div ref={messagesEndRef} />
          </Space>
          {
            fileContent && <Badge size="large" count={<CloseOutlined onClick={() => setFileContent(null)} />}>
              <Avatar icon={<FileOutlined />} shape="square" size="large" />
            </Badge>
          }

          <Space.Compact style={{ width: "100%", marginTop: "10px" }}>
            <TextArea
              style={{ borderRadius: "10px 0 0 10px" }}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPressEnter={handleKeyPress}
              placeholder="typing here..."
              autoSize={{ minRows: 2, maxRows: 4 }}
            />
            <Upload
              accept=".txt"
              showUploadList={false}
              beforeUpload={() => false}
              onChange={handleFileChange}
            >
              <Button icon={<UploadOutlined />} style={{
                height: "54px",
              }} />
            </Upload>
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSend}
              className="send-button"
              disabled={inputValue.trim() === ''}
            />
          </Space.Compact>
        </Card>
      </Content>
      <Footer className="footer">
        <Text type="secondary">© 2026 Content generated by AI</Text>
      </Footer>
    </Layout>
  );
};