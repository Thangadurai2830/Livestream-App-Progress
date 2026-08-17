import cv2
import threading
import time
from flask import Response, jsonify
import base64
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import io

class RTSPStreamer:
    def __init__(self):
        self.cap = None
        self.streaming = False
        self.rtsp_url = None
        self.overlays = []
        self.lock = threading.Lock()
    
    def set_rtsp_url(self, url):
        """Set the RTSP URL for streaming"""
        self.rtsp_url = url
    
    def set_overlays(self, overlays):
        """Set overlays to be applied to the stream"""
        with self.lock:
            self.overlays = overlays
    
    def start_stream(self):
        """Start the RTSP stream"""
        if not self.rtsp_url:
            return False, "No RTSP URL provided"
        
        try:
            self.cap = cv2.VideoCapture(self.rtsp_url)
            if not self.cap.isOpened():
                return False, "Failed to open RTSP stream"
            
            self.streaming = True
            return True, "Stream started successfully"
        except Exception as e:
            return False, f"Error starting stream: {str(e)}"
    
    def stop_stream(self):
        """Stop the RTSP stream"""
        self.streaming = False
        if self.cap:
            self.cap.release()
            self.cap = None
    
    def apply_overlays(self, frame):
        """Apply overlays to the frame"""
        with self.lock:
            for overlay in self.overlays:
                if overlay['type'] == 'text':
                    frame = self.add_text_overlay(frame, overlay)
                elif overlay['type'] == 'logo':
                    frame = self.add_logo_overlay(frame, overlay)
        return frame
    
    def add_text_overlay(self, frame, overlay):
        """Add text overlay to frame"""
        try:
            # Convert BGR to RGB for PIL
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            pil_image = Image.fromarray(frame_rgb)
            draw = ImageDraw.Draw(pil_image)
            
            # Get overlay properties
            text = overlay['content']
            position = (overlay['position']['x'], overlay['position']['y'])
            
            # Get style properties
            style = overlay.get('style', {})
            font_size = style.get('fontSize', 24)
            color = style.get('color', 'white')
            
            try:
                font = ImageFont.truetype("arial.ttf", font_size)
            except:
                font = ImageFont.load_default()
            
            # Draw text
            draw.text(position, text, font=font, fill=color)
            
            # Convert back to BGR
            frame_bgr = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)
            return frame_bgr
        except Exception as e:
            print(f"Error adding text overlay: {e}")
            return frame
    
    def add_logo_overlay(self, frame, overlay):
        """Add logo overlay to frame"""
        try:
            # This is a placeholder for logo overlay
            # In a real implementation, you would load the logo image
            # and blend it with the frame
            position = overlay['position']
            size = overlay['size']
            
            # Draw a simple rectangle as placeholder
            cv2.rectangle(frame, 
                         (position['x'], position['y']), 
                         (position['x'] + size['width'], position['y'] + size['height']), 
                         (0, 255, 0), 2)
            
            # Add text indicating it's a logo placeholder
            cv2.putText(frame, 'LOGO', 
                       (position['x'] + 10, position['y'] + 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
            
            return frame
        except Exception as e:
            print(f"Error adding logo overlay: {e}")
            return frame
    
    def generate_frames(self):
        """Generate frames for streaming"""
        while self.streaming and self.cap and self.cap.isOpened():
            ret, frame = self.cap.read()
            if not ret:
                break
            
            # Apply overlays
            frame = self.apply_overlays(frame)
            
            # Encode frame as JPEG
            ret, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            if ret:
                frame_bytes = buffer.tobytes()
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
            
            time.sleep(0.033)  # ~30 FPS
    
    def get_frame_as_base64(self):
        """Get a single frame as base64 encoded string"""
        if not self.streaming or not self.cap or not self.cap.isOpened():
            return None
        
        ret, frame = self.cap.read()
        if ret:
            # Apply overlays
            frame = self.apply_overlays(frame)
            
            # Encode frame as JPEG
            ret, buffer = cv2.imencode('.jpg', frame)
            if ret:
                frame_base64 = base64.b64encode(buffer).decode('utf-8')
                return frame_base64
        
        return None

# Global streamer instance
streamer = RTSPStreamer()

def get_video_stream():
    """Get video stream response"""
    return Response(streamer.generate_frames(),
                   mimetype='multipart/x-mixed-replace; boundary=frame')

def start_rtsp_stream(rtsp_url):
    """Start RTSP streaming"""
    streamer.set_rtsp_url(rtsp_url)
    return streamer.start_stream()

def stop_rtsp_stream():
    """Stop RTSP streaming"""
    streamer.stop_stream()

def update_stream_overlays(overlays):
    """Update overlays for the stream"""
    streamer.set_overlays(overlays)

def get_stream_frame():
    """Get current frame as base64"""
    return streamer.get_frame_as_base64()