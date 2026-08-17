# RTSP Livestream Frontend

React-based frontend application for RTSP video streaming with overlay management.

## Features
- Modern React 18 application
- Responsive design with styled-components
- RTSP stream integration
- Interactive overlay management
- Drag-and-drop overlay positioning
- Real-time video controls
- Beautiful gradient UI design

## Tech Stack
- React 18
- React Router DOM
- Styled Components
- Axios for API calls
- React Draggable
- React Resizable
- Lucide React (icons)

## Setup

### Prerequisites
- Node.js 16+
- npm or yarn
- Backend API running on port 5000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── Header.js          # Navigation header
│   ├── LandingPage.js     # Home page with RTSP input
│   ├── StreamPlayer.js    # Video player with controls
│   └── OverlayManager.js  # Overlay CRUD interface
├── App.js                 # Main app component
├── App.css               # Global styles
├── index.js              # React entry point
└── index.css             # Additional global styles
```

## Features Overview

### Landing Page
- RTSP URL input with validation
- Example RTSP URLs for testing
- Feature showcase
- Stream initialization

### Stream Player
- Real-time video streaming
- Play/pause controls
- Volume adjustment
- Overlay preview and positioning
- Quick overlay creation

### Overlay Manager
- Complete CRUD operations
- Advanced overlay configuration
- Bulk overlay management
- Real-time preview

## API Integration

The frontend communicates with the Flask backend through these endpoints:

- `GET /api/overlays` - Fetch all overlays
- `POST /api/overlays` - Create new overlay
- `PUT /api/overlays/:id` - Update overlay
- `DELETE /api/overlays/:id` - Delete overlay
- `POST /api/stream/start` - Start RTSP stream
- `POST /api/stream/stop` - Stop RTSP stream
- `GET /api/stream/frame` - Get current frame
- `POST /api/stream/update-overlays` - Update stream overlays

## Styling

The application uses a modern design with:
- Gradient backgrounds
- Glass morphism effects
- Smooth animations
- Responsive grid layouts
- Custom styled components

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development

### Available Scripts

- `npm start` - Start development server
- `npm test` - Run tests
- `npm run build` - Build for production
- `npm run eject` - Eject from Create React App

### Environment Variables

Create a `.env` file in the frontend directory:

```
REACT_APP_API_URL=http://localhost:5000
```