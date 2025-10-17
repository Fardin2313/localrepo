from flask import Flask, request, jsonify, send_file, render_template
import os
from werkzeug.utils import secure_filename
import subprocess
from pathlib import Path

app = Flask(__name__, static_folder='static', static_url_path='')

# Configure upload folder
UPLOAD_FOLDER = Path('uploads')
OUTPUT_FOLDER = Path('output')
UPLOAD_FOLDER.mkdir(exist_ok=True)
OUTPUT_FOLDER.mkdir(exist_ok=True)

@app.route('/')
def index():
    return app.send_static_file('index.html')

@app.route('/api/process', methods=['POST'])
def process_audio():
    if 'audio' not in request.files:
        return jsonify({'error': 'No audio file uploaded'}), 400
    
    audio_file = request.files['audio']
    if audio_file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    # Get parameters
    model = request.form.get('model', 'spleeter')
    stems = int(request.form.get('stems', '4'))
    create_clip = request.form.get('createClip', 'false').lower() == 'true'
    
    # Save uploaded file
    filename = secure_filename(audio_file.filename)
    input_path = UPLOAD_FOLDER / filename
    audio_file.save(input_path)

    try:
        # Process with separate.py
        cmd = ['python', 'separate.py', 
               '--input', str(input_path),
               '--output_dir', str(OUTPUT_FOLDER),
               '--model', model,
               '--stems', str(stems)]
        
        if create_clip:
            cmd.extend(['--clip_seconds', '20'])
        
        subprocess.run(cmd, check=True)

        # Get output files
        stem_files = []
        output_dir = OUTPUT_FOLDER / f"{Path(filename).stem}-stems"
        if model == 'demucs':
            output_dir = OUTPUT_FOLDER / 'demucs' / Path(filename).stem

        for stem_file in output_dir.glob('*.wav'):
            stem_name = stem_file.stem
            stem_files.append({
                'name': stem_name,
                'url': f'/download/{stem_file.relative_to(OUTPUT_FOLDER)}'
            })

        return jsonify({
            'success': True,
            'stems': stem_files
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

    finally:
        # Clean up upload
        input_path.unlink(missing_ok=True)

@app.route('/download/<path:filename>')
def download_file(filename):
    return send_file(OUTPUT_FOLDER / filename, as_attachment=True)

if __name__ == '__main__':
    app.run(debug=True, port=5000)