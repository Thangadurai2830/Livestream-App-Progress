# RTSP Livestream Backend

Flask-based API server for RTSP video streaming with overlay management.

## Features
- RTSP video streaming
- Real-time overlay application
- CRUD API for overlay management
- MongoDB integration
- CORS enabled for frontend integration

## Setup

### Prerequisites
- Python 3.8+
- MongoDB (local or cloud)
- OpenCV dependencies

### Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Set up MongoDB:
   - Install MongoDB locally or use MongoDB Atlas
   - Default connection: `mongodb://localhost:27017/`
   - Set `MONGO_URI` environment variable if using different connection

3. Run the application:
```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /` - API health check

### Overlay Management
- `GET /api/overlays` - Get all overlays
- `POST /api/overlays` - Create new overlay
- `GET /api/overlays/<id>` - Get specific overlay
- `PUT /api/overlays/<id>` - Update overlay
- `DELETE /api/overlays/<id>` - Delete overlay

### Streaming
- `POST /api/stream/start` - Start RTSP stream
- `POST /api/stream/stop` - Stop RTSP stream
- `GET /api/stream/video` - Video stream endpoint
- `GET /api/stream/frame` - Get current frame as base64
- `POST /api/stream/update-overlays` - Update stream overlays

## Overlay Data Structure

```json
{
  "name": "Sample Overlay",
  "type": "text",
  "content": "Hello World",
  "position": {"x": 100, "y": 50},
  "size": {"width": 200, "height": 100},
  "style": {
    "fontSize": 24,
    "color": "white"
  }
}
```

## RTSP URL Examples

For testing, you can use:
- RTSP test streams from online sources
- Local video files converted to RTSP
- IP camera streams

Example RTSP URLs:
- `rtsp://wowzaec2demo.streamlock.net/vod/mp4:BigBuckBunny_115k.mov`
- `rtsp://your-camera-ip:554/stream`