import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Play, Video, Settings, Zap } from 'lucide-react';
import axios from 'axios';

const Container = styled.div`
  text-align: center;
  color: white;
`;

const Hero = styled.section`
  padding: 4rem 0;
  margin-bottom: 3rem;
`;

const Title = styled.h1`
  font-size: 3.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
  background: linear-gradient(45deg, #fff, #e0e7ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Subtitle = styled.p`
  font-size: 1.25rem;
  opacity: 0.9;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const StreamSection = styled.section`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 3rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

const InputGroup = styled.div`
  max-width: 600px;
  margin: 0 auto 2rem;
  display: flex;
  gap: 1rem;
  align-items: end;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const InputWrapper = styled.div`
  flex: 1;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  text-align: left;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  font-size: 16px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  backdrop-filter: blur(10px);
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }
  
  &:focus {
    outline: none;
    border-color: rgba(255, 255, 255, 0.6);
    box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
  }
`;

const StartButton = styled.button`
  padding: 12px 24px;
  background: linear-gradient(45deg, #10b981, #059669);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ExampleUrls = styled.div`
  text-align: left;
  margin-top: 1rem;
`;

const ExampleTitle = styled.h4`
  margin-bottom: 0.5rem;
  color: rgba(255, 255, 255, 0.9);
`;

const ExampleUrl = styled.button`
  display: block;
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  padding: 0.25rem 0;
  cursor: pointer;
  font-size: 0.9rem;
  
  &:hover {
    color: white;
  }
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
`;

const FeatureCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
  }
`;

const FeatureIcon = styled.div`
  margin-bottom: 1rem;
  color: #10b981;
`;

const FeatureTitle = styled.h3`
  margin-bottom: 0.5rem;
  font-size: 1.25rem;
`;

const FeatureDescription = styled.p`
  opacity: 0.8;
  line-height: 1.6;
`;

const Alert = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
  
  ${props => props.type === 'error' && `
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #fca5a5;
  `}
  
  ${props => props.type === 'success' && `
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #6ee7b7;
  `}
`;

function LandingPage() {
  const [rtspUrl, setRtspUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const navigate = useNavigate();

  const exampleUrls = [
    'rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov',
    'rtsp://demo.rtsp.org/rtsp_simple_server/test',
    'rtsp://your-camera-ip:554/stream'
  ];

  const handleStartStream = async () => {
    if (!rtspUrl.trim()) {
      setMessage('Please enter an RTSP URL');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post('/api/stream/start', {
        rtsp_url: rtspUrl
      });

      if (response.data.streaming) {
        setMessage('Stream started successfully!');
        setMessageType('success');
        setTimeout(() => {
          navigate('/stream');
        }, 1500);
      }
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to start stream');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (url) => {
    setRtspUrl(url);
  };

  return (
    <Container>
      <Hero>
        <Title>RTSP Livestream Player</Title>
        <Subtitle>
          Stream RTSP video with custom overlays. Add logos, text, and interactive elements to your livestream.
        </Subtitle>
      </Hero>

      <StreamSection>
        <SectionTitle>
          <Video size={24} />
          Start Streaming
        </SectionTitle>
        
        <InputGroup>
          <InputWrapper>
            <Label>RTSP URL</Label>
            <Input
              type="text"
              placeholder="rtsp://your-stream-url:554/stream"
              value={rtspUrl}
              onChange={(e) => setRtspUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleStartStream()}
            />
            
            <ExampleUrls>
              <ExampleTitle>Example URLs:</ExampleTitle>
              {exampleUrls.map((url, index) => (
                <ExampleUrl
                  key={index}
                  onClick={() => handleExampleClick(url)}
                >
                  {url}
                </ExampleUrl>
              ))}
            </ExampleUrls>
          </InputWrapper>
          
          <StartButton
            onClick={handleStartStream}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="spinner" style={{width: '16px', height: '16px', borderWidth: '2px'}} />
                Starting...
              </>
            ) : (
              <>
                <Play size={18} />
                Start Stream
              </>
            )}
          </StartButton>
        </InputGroup>
        
        {message && (
          <Alert type={messageType}>
            {message}
          </Alert>
        )}
      </StreamSection>

      <FeaturesGrid>
        <FeatureCard>
          <FeatureIcon>
            <Video size={32} />
          </FeatureIcon>
          <FeatureTitle>RTSP Streaming</FeatureTitle>
          <FeatureDescription>
            Connect to any RTSP stream source including IP cameras, streaming servers, and live broadcasts.
          </FeatureDescription>
        </FeatureCard>
        
        <FeatureCard>
          <FeatureIcon>
            <Settings size={32} />
          </FeatureIcon>
          <FeatureTitle>Custom Overlays</FeatureTitle>
          <FeatureDescription>
            Add text, logos, and graphics on top of your stream. Position and resize overlays with drag-and-drop.
          </FeatureDescription>
        </FeatureCard>
        
        <FeatureCard>
          <FeatureIcon>
            <Zap size={32} />
          </FeatureIcon>
          <FeatureTitle>Real-time Controls</FeatureTitle>
          <FeatureDescription>
            Full video controls including play, pause, volume adjustment, and live overlay management.
          </FeatureDescription>
        </FeatureCard>
      </FeaturesGrid>
    </Container>
  );
}

export default LandingPage;