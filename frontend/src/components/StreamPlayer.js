import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { Play, Pause, Volume2, VolumeX, Settings, Plus, X } from 'lucide-react';
import axios from 'axios';
import Draggable from 'react-draggable';
import { Resizable } from 'react-resizable';

const Container = styled.div`
  color: white;
`;

const PlayerSection = styled.section`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const VideoContainer = styled.div`
  position: relative;
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 1rem;
  aspect-ratio: 16/9;
  max-height: 500px;
`;

const VideoElement = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: ${props => props.show ? 'block' : 'none'};
`;

const VideoPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1a1a1a;
  color: #666;
  font-size: 1.2rem;
`;

const OverlayElement = styled.div`
  position: absolute;
  background: ${props => props.type === 'text' ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 255, 0, 0.3)'};
  color: white;
  padding: ${props => props.type === 'text' ? '8px 12px' : '0'};
  border-radius: 4px;
  font-size: ${props => props.fontSize || 16}px;
  font-weight: 600;
  cursor: move;
  border: 2px solid ${props => props.selected ? '#10b981' : 'transparent'};
  user-select: none;
  
  &:hover {
    border-color: #10b981;
  }
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.8);
  border-radius: 8px;
`;

const ControlButton = styled.button`
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  display: flex;
  align-items: center;
  transition: background 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const VolumeSlider = styled.input`
  width: 100px;
  margin-left: 0.5rem;
`;

const OverlayControls = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const OverlayForm = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 600;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 8px 12px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 14px;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
  
  &:focus {
    outline: none;
    border-color: #10b981;
  }
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #10b981;
  }
  
  option {
    background: #333;
    color: white;
  }
`;

const AddButton = styled.button`
  padding: 8px 16px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  transition: background 0.3s ease;
  
  &:hover {
    background: #059669;
  }
`;

const OverlayList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
`;

const OverlayCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const OverlayCardHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const OverlayName = styled.h4`
  margin: 0;
  flex: 1;
`;

const DeleteButton = styled.button`
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 4px 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  
  &:hover {
    background: #dc2626;
  }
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

function StreamPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);
  const [overlays, setOverlays] = useState([]);
  const [selectedOverlay, setSelectedOverlay] = useState(null);
  const [streamFrame, setStreamFrame] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  
  // New overlay form state
  const [newOverlay, setNewOverlay] = useState({
    name: '',
    type: 'text',
    content: '',
    x: 50,
    y: 50,
    width: 200,
    height: 50,
    fontSize: 16,
    color: '#ffffff'
  });
  
  const intervalRef = useRef(null);
  
  useEffect(() => {
    loadOverlays();
    if (isPlaying) {
      startFrameUpdates();
    } else {
      stopFrameUpdates();
    }
    
    return () => stopFrameUpdates();
  }, [isPlaying]);
  
  const startFrameUpdates = () => {
    intervalRef.current = setInterval(async () => {
      try {
        const response = await axios.get('/api/stream/frame');
        if (response.data.frame) {
          setStreamFrame(`data:image/jpeg;base64,${response.data.frame}`);
        }
      } catch (error) {
        console.error('Error fetching frame:', error);
      }
    }, 100); // 10 FPS
  };
  
  const stopFrameUpdates = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };
  
  const loadOverlays = async () => {
    try {
      const response = await axios.get('/api/overlays');
      setOverlays(response.data);
      updateStreamOverlays(response.data);
    } catch (error) {
      console.error('Error loading overlays:', error);
    }
  };
  
  const updateStreamOverlays = async (overlayList) => {
    try {
      await axios.post('/api/stream/update-overlays', {
        overlays: overlayList
      });
    } catch (error) {
      console.error('Error updating stream overlays:', error);
    }
  };
  
  const handlePlay = () => {
    setIsPlaying(!isPlaying);
  };
  
  const handleVolumeChange = (e) => {
    setVolume(e.target.value);
  };
  
  const handleMute = () => {
    setIsMuted(!isMuted);
  };
  
  const handleAddOverlay = async () => {
    if (!newOverlay.name || !newOverlay.content) {
      setMessage('Please fill in overlay name and content');
      setMessageType('error');
      return;
    }
    
    try {
      const overlayData = {
        name: newOverlay.name,
        type: newOverlay.type,
        content: newOverlay.content,
        position: { x: newOverlay.x, y: newOverlay.y },
        size: { width: newOverlay.width, height: newOverlay.height },
        style: {
          fontSize: newOverlay.fontSize,
          color: newOverlay.color
        }
      };
      
      await axios.post('/api/overlays', overlayData);
      setMessage('Overlay added successfully!');
      setMessageType('success');
      
      // Reset form
      setNewOverlay({
        name: '',
        type: 'text',
        content: '',
        x: 50,
        y: 50,
        width: 200,
        height: 50,
        fontSize: 16,
        color: '#ffffff'
      });
      
      loadOverlays();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error adding overlay');
      setMessageType('error');
    }
  };
  
  const handleDeleteOverlay = async (overlayId) => {
    try {
      await axios.delete(`/api/overlays/${overlayId}`);
      setMessage('Overlay deleted successfully!');
      setMessageType('success');
      loadOverlays();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error deleting overlay');
      setMessageType('error');
    }
  };
  
  const handleOverlayDrag = async (overlayId, data) => {
    try {
      const overlay = overlays.find(o => o._id === overlayId);
      if (overlay) {
        const updatedOverlay = {
          ...overlay,
          position: { x: data.x, y: data.y }
        };
        
        await axios.put(`/api/overlays/${overlayId}`, updatedOverlay);
        loadOverlays();
      }
    } catch (error) {
      console.error('Error updating overlay position:', error);
    }
  };
  
  return (
    <Container>
      <PlayerSection>
        <SectionTitle>
          <Play size={24} />
          Stream Player
        </SectionTitle>
        
        <VideoContainer>
          {streamFrame ? (
            <>
              <VideoElement src={streamFrame} show={isPlaying} alt="Stream" />
              {overlays.map((overlay) => (
                <Draggable
                  key={overlay._id}
                  position={{ x: overlay.position.x, y: overlay.position.y }}
                  onStop={(e, data) => handleOverlayDrag(overlay._id, data)}
                >
                  <OverlayElement
                    type={overlay.type}
                    fontSize={overlay.style?.fontSize}
                    selected={selectedOverlay === overlay._id}
                    onClick={() => setSelectedOverlay(overlay._id)}
                  >
                    {overlay.type === 'text' ? overlay.content : 'LOGO'}
                  </OverlayElement>
                </Draggable>
              ))}
            </>
          ) : (
            <VideoPlaceholder>
              {isPlaying ? 'Loading stream...' : 'Click play to start streaming'}
            </VideoPlaceholder>
          )}
        </VideoContainer>
        
        <Controls>
          <ControlButton onClick={handlePlay}>
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </ControlButton>
          
          <ControlButton onClick={handleMute}>
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </ControlButton>
          
          <VolumeSlider
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
          />
        </Controls>
      </PlayerSection>
      
      <OverlayControls>
        <SectionTitle>
          <Settings size={24} />
          Overlay Management
        </SectionTitle>
        
        {message && (
          <Alert type={messageType}>
            {message}
          </Alert>
        )}
        
        <OverlayForm>
          <FormGroup>
            <Label>Name</Label>
            <Input
              type="text"
              placeholder="Overlay name"
              value={newOverlay.name}
              onChange={(e) => setNewOverlay({...newOverlay, name: e.target.value})}
            />
          </FormGroup>
          
          <FormGroup>
            <Label>Type</Label>
            <Select
              value={newOverlay.type}
              onChange={(e) => setNewOverlay({...newOverlay, type: e.target.value})}
            >
              <option value="text">Text</option>
              <option value="logo">Logo</option>
            </Select>
          </FormGroup>
          
          <FormGroup>
            <Label>Content</Label>
            <Input
              type="text"
              placeholder={newOverlay.type === 'text' ? 'Text content' : 'Logo URL'}
              value={newOverlay.content}
              onChange={(e) => setNewOverlay({...newOverlay, content: e.target.value})}
            />
          </FormGroup>
          
          <FormGroup>
            <Label>X Position</Label>
            <Input
              type="number"
              value={newOverlay.x}
              onChange={(e) => setNewOverlay({...newOverlay, x: parseInt(e.target.value)})}
            />
          </FormGroup>
          
          <FormGroup>
            <Label>Y Position</Label>
            <Input
              type="number"
              value={newOverlay.y}
              onChange={(e) => setNewOverlay({...newOverlay, y: parseInt(e.target.value)})}
            />
          </FormGroup>
          
          {newOverlay.type === 'text' && (
            <FormGroup>
              <Label>Font Size</Label>
              <Input
                type="number"
                value={newOverlay.fontSize}
                onChange={(e) => setNewOverlay({...newOverlay, fontSize: parseInt(e.target.value)})}
              />
            </FormGroup>
          )}
          
          <FormGroup>
            <AddButton onClick={handleAddOverlay}>
              <Plus size={16} />
              Add Overlay
            </AddButton>
          </FormGroup>
        </OverlayForm>
        
        <OverlayList>
          {overlays.map((overlay) => (
            <OverlayCard key={overlay._id}>
              <OverlayCardHeader>
                <OverlayName>{overlay.name}</OverlayName>
                <DeleteButton onClick={() => handleDeleteOverlay(overlay._id)}>
                  <X size={14} />
                </DeleteButton>
              </OverlayCardHeader>
              <p>Type: {overlay.type}</p>
              <p>Content: {overlay.content}</p>
              <p>Position: ({overlay.position.x}, {overlay.position.y})</p>
            </OverlayCard>
          ))}
        </OverlayList>
      </OverlayControls>
    </Container>
  );
}

export default StreamPlayer;