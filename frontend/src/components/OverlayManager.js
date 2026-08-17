import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { Settings, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import axios from 'axios';

const Container = styled.div`
  color: white;
`;

const Header = styled.section`
  text-align: center;
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  opacity: 0.8;
`;

const Section = styled.section`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Form = styled.form`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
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
  color: rgba(255, 255, 255, 0.9);
`;

const Input = styled.input`
  padding: 12px 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 16px;
  transition: border-color 0.3s ease;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
  
  &:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }
`;

const Select = styled.select`
  padding: 12px 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 16px;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: #10b981;
  }
  
  option {
    background: #333;
    color: white;
  }
`;

const TextArea = styled.textarea`
  padding: 12px 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 16px;
  resize: vertical;
  min-height: 100px;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
  
  &:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  grid-column: 1 / -1;
  justify-content: flex-start;
`;

const Button = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
  
  ${props => props.variant === 'primary' && `
    background: linear-gradient(45deg, #10b981, #059669);
    color: white;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
    }
  `}
  
  ${props => props.variant === 'secondary' && `
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border: 2px solid rgba(255, 255, 255, 0.3);
    
    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  `}
  
  ${props => props.variant === 'danger' && `
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
      transform: translateY(-2px);
    }
  `}
`;

const OverlayGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const OverlayCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
  }
`;

const OverlayHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const OverlayName = styled.h3`
  margin: 0;
  font-size: 1.2rem;
  color: #10b981;
`;

const OverlayType = styled.span`
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
`;

const OverlayContent = styled.div`
  margin-bottom: 1rem;
`;

const OverlayProperty = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  
  span:first-child {
    color: rgba(255, 255, 255, 0.7);
  }
  
  span:last-child {
    color: white;
    font-weight: 500;
  }
`;

const OverlayActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  padding: 8px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: background 0.3s ease;
  
  ${props => props.variant === 'edit' && `
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
  `}
  
  ${props => props.variant === 'delete' && `
    background: #ef4444;
    color: white;
    
    &:hover {
      background: #dc2626;
    }
  `}
`;

const Alert = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  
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

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: rgba(255, 255, 255, 0.6);
  
  h3 {
    margin-bottom: 0.5rem;
    color: rgba(255, 255, 255, 0.8);
  }
`;

function OverlayManager() {
  const [overlays, setOverlays] = useState([]);
  const [editingOverlay, setEditingOverlay] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [formData, setFormData] = useState({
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

  useEffect(() => {
    loadOverlays();
  }, []);

  const loadOverlays = async () => {
    try {
      const response = await axios.get('/api/overlays');
      setOverlays(response.data);
    } catch (error) {
      setMessage('Error loading overlays');
      setMessageType('error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.content) {
      setMessage('Please fill in all required fields');
      setMessageType('error');
      return;
    }

    try {
      const overlayData = {
        name: formData.name,
        type: formData.type,
        content: formData.content,
        position: { x: formData.x, y: formData.y },
        size: { width: formData.width, height: formData.height },
        style: {
          fontSize: formData.fontSize,
          color: formData.color
        }
      };

      if (editingOverlay) {
        await axios.put(`/api/overlays/${editingOverlay._id}`, overlayData);
        setMessage('Overlay updated successfully!');
        setEditingOverlay(null);
      } else {
        await axios.post('/api/overlays', overlayData);
        setMessage('Overlay created successfully!');
      }
      
      setMessageType('success');
      resetForm();
      loadOverlays();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error saving overlay');
      setMessageType('error');
    }
  };

  const handleEdit = (overlay) => {
    setEditingOverlay(overlay);
    setFormData({
      name: overlay.name,
      type: overlay.type,
      content: overlay.content,
      x: overlay.position.x,
      y: overlay.position.y,
      width: overlay.size.width,
      height: overlay.size.height,
      fontSize: overlay.style?.fontSize || 16,
      color: overlay.style?.color || '#ffffff'
    });
  };

  const handleDelete = async (overlayId) => {
    if (!window.confirm('Are you sure you want to delete this overlay?')) {
      return;
    }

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

  const resetForm = () => {
    setFormData({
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
    setEditingOverlay(null);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Container>
      <Header>
        <Title>
          <Settings size={32} />
          Overlay Manager
        </Title>
        <Subtitle>
          Create, edit, and manage custom overlays for your livestream
        </Subtitle>
      </Header>

      <Section>
        <SectionTitle>
          <Plus size={20} />
          {editingOverlay ? 'Edit Overlay' : 'Create New Overlay'}
        </SectionTitle>
        
        {message && (
          <Alert type={messageType}>
            {message}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Overlay Name *</Label>
            <Input
              type="text"
              placeholder="Enter overlay name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Type</Label>
            <Select
              value={formData.type}
              onChange={(e) => handleInputChange('type', e.target.value)}
            >
              <option value="text">Text Overlay</option>
              <option value="logo">Logo Overlay</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Content *</Label>
            {formData.type === 'text' ? (
              <TextArea
                placeholder="Enter text content"
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                required
              />
            ) : (
              <Input
                type="text"
                placeholder="Enter logo URL or identifier"
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                required
              />
            )}
          </FormGroup>

          <FormGroup>
            <Label>X Position</Label>
            <Input
              type="number"
              min="0"
              value={formData.x}
              onChange={(e) => handleInputChange('x', parseInt(e.target.value) || 0)}
            />
          </FormGroup>

          <FormGroup>
            <Label>Y Position</Label>
            <Input
              type="number"
              min="0"
              value={formData.y}
              onChange={(e) => handleInputChange('y', parseInt(e.target.value) || 0)}
            />
          </FormGroup>

          <FormGroup>
            <Label>Width</Label>
            <Input
              type="number"
              min="1"
              value={formData.width}
              onChange={(e) => handleInputChange('width', parseInt(e.target.value) || 1)}
            />
          </FormGroup>

          <FormGroup>
            <Label>Height</Label>
            <Input
              type="number"
              min="1"
              value={formData.height}
              onChange={(e) => handleInputChange('height', parseInt(e.target.value) || 1)}
            />
          </FormGroup>

          {formData.type === 'text' && (
            <>
              <FormGroup>
                <Label>Font Size</Label>
                <Input
                  type="number"
                  min="8"
                  max="72"
                  value={formData.fontSize}
                  onChange={(e) => handleInputChange('fontSize', parseInt(e.target.value) || 16)}
                />
              </FormGroup>

              <FormGroup>
                <Label>Text Color</Label>
                <Input
                  type="color"
                  value={formData.color}
                  onChange={(e) => handleInputChange('color', e.target.value)}
                />
              </FormGroup>
            </>
          )}

          <ButtonGroup>
            <Button type="submit" variant="primary">
              <Save size={16} />
              {editingOverlay ? 'Update Overlay' : 'Create Overlay'}
            </Button>
            
            {editingOverlay && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                <X size={16} />
                Cancel
              </Button>
            )}
          </ButtonGroup>
        </Form>
      </Section>

      <Section>
        <SectionTitle>
          <Settings size={20} />
          Existing Overlays ({overlays.length})
        </SectionTitle>

        {overlays.length === 0 ? (
          <EmptyState>
            <h3>No overlays created yet</h3>
            <p>Create your first overlay using the form above</p>
          </EmptyState>
        ) : (
          <OverlayGrid>
            {overlays.map((overlay) => (
              <OverlayCard key={overlay._id}>
                <OverlayHeader>
                  <OverlayName>{overlay.name}</OverlayName>
                  <OverlayType>{overlay.type}</OverlayType>
                </OverlayHeader>
                
                <OverlayContent>
                  <OverlayProperty>
                    <span>Content:</span>
                    <span>{overlay.content.substring(0, 30)}{overlay.content.length > 30 ? '...' : ''}</span>
                  </OverlayProperty>
                  
                  <OverlayProperty>
                    <span>Position:</span>
                    <span>({overlay.position.x}, {overlay.position.y})</span>
                  </OverlayProperty>
                  
                  <OverlayProperty>
                    <span>Size:</span>
                    <span>{overlay.size.width} × {overlay.size.height}</span>
                  </OverlayProperty>
                  
                  {overlay.type === 'text' && overlay.style && (
                    <OverlayProperty>
                      <span>Font Size:</span>
                      <span>{overlay.style.fontSize}px</span>
                    </OverlayProperty>
                  )}
                </OverlayContent>
                
                <OverlayActions>
                  <ActionButton
                    variant="edit"
                    onClick={() => handleEdit(overlay)}
                    title="Edit overlay"
                  >
                    <Edit size={16} />
                  </ActionButton>
                  
                  <ActionButton
                    variant="delete"
                    onClick={() => handleDelete(overlay._id)}
                    title="Delete overlay"
                  >
                    <Trash2 size={16} />
                  </ActionButton>
                </OverlayActions>
              </OverlayCard>
            ))}
          </OverlayGrid>
        )}
      </Section>
    </Container>
  );
}

export default OverlayManager;