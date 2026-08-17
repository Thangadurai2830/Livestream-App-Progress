from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import os
from datetime import datetime
from streaming import get_video_stream, start_rtsp_stream, stop_rtsp_stream, update_stream_overlays, get_stream_frame

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# MongoDB configuration
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/')
client = MongoClient(MONGO_URI)
db = client['rtsp_app']
overlays_collection = db['overlays']

# Helper function to convert ObjectId to string
def serialize_overlay(overlay):
    if overlay:
        overlay['_id'] = str(overlay['_id'])
    return overlay

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({'status': 'RTSP Livestream API is running', 'timestamp': datetime.now().isoformat()})

# CRUD endpoints for overlays
@app.route('/api/overlays', methods=['GET'])
def get_overlays():
    """Get all overlay settings"""
    try:
        overlays = list(overlays_collection.find())
        return jsonify([serialize_overlay(overlay) for overlay in overlays])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/overlays', methods=['POST'])
def create_overlay():
    """Create a new overlay setting"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'type', 'content', 'position', 'size']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        overlay = {
            'name': data['name'],
            'type': data['type'],  # 'text' or 'logo'
            'content': data['content'],  # text content or image URL
            'position': data['position'],  # {'x': int, 'y': int}
            'size': data['size'],  # {'width': int, 'height': int}
            'style': data.get('style', {}),  # optional styling
            'created_at': datetime.now(),
            'updated_at': datetime.now()
        }
        
        result = overlays_collection.insert_one(overlay)
        overlay['_id'] = str(result.inserted_id)
        
        return jsonify(overlay), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/overlays/<overlay_id>', methods=['GET'])
def get_overlay(overlay_id):
    """Get a specific overlay by ID"""
    try:
        overlay = overlays_collection.find_one({'_id': ObjectId(overlay_id)})
        if not overlay:
            return jsonify({'error': 'Overlay not found'}), 404
        
        return jsonify(serialize_overlay(overlay))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/overlays/<overlay_id>', methods=['PUT'])
def update_overlay(overlay_id):
    """Update an existing overlay"""
    try:
        data = request.get_json()
        data['updated_at'] = datetime.now()
        
        result = overlays_collection.update_one(
            {'_id': ObjectId(overlay_id)},
            {'$set': data}
        )
        
        if result.matched_count == 0:
            return jsonify({'error': 'Overlay not found'}), 404
        
        updated_overlay = overlays_collection.find_one({'_id': ObjectId(overlay_id)})
        return jsonify(serialize_overlay(updated_overlay))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/overlays/<overlay_id>', methods=['DELETE'])
def delete_overlay(overlay_id):
    """Delete an overlay"""
    try:
        result = overlays_collection.delete_one({'_id': ObjectId(overlay_id)})
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Overlay not found'}), 404
        
        return jsonify({'message': 'Overlay deleted successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Streaming endpoints
@app.route('/api/stream/start', methods=['POST'])
def start_stream():
    """Start RTSP stream"""
    try:
        data = request.get_json()
        rtsp_url = data.get('rtsp_url')
        
        if not rtsp_url:
            return jsonify({'error': 'RTSP URL is required'}), 400
        
        success, message = start_rtsp_stream(rtsp_url)
        
        if success:
            return jsonify({'message': message, 'streaming': True})
        else:
            return jsonify({'error': message}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stream/stop', methods=['POST'])
def stop_stream():
    """Stop RTSP stream"""
    try:
        stop_rtsp_stream()
        return jsonify({'message': 'Stream stopped successfully', 'streaming': False})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stream/video')
def video_feed():
    """Video streaming route"""
    return get_video_stream()

@app.route('/api/stream/frame')
def get_frame():
    """Get current frame as base64"""
    try:
        frame = get_stream_frame()
        if frame:
            return jsonify({'frame': frame})
        else:
            return jsonify({'error': 'No frame available'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stream/update-overlays', methods=['POST'])
def update_overlays():
    """Update overlays for the current stream"""
    try:
        data = request.get_json()
        overlays = data.get('overlays', [])
        
        update_stream_overlays(overlays)
        return jsonify({'message': 'Overlays updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)