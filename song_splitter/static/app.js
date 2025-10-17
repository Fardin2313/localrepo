class SongSplitter {
    constructor() {
        this.initializeElements();
        this.addEventListeners();
        this.currentFile = null;
    }

    initializeElements() {
        // Upload elements
        this.dropzone = document.getElementById('dropzone');
        this.fileInput = document.getElementById('fileInput');
        this.fileInfo = document.getElementById('fileInfo');

        // Option elements
        this.modelSelect = document.getElementById('modelSelect');
        this.stemsSelect = document.getElementById('stemsSelect');
        this.createClip = document.getElementById('createClip');
        this.startButton = document.getElementById('startButton');

        // Progress elements
        this.progressSection = document.querySelector('.progress-section');
        this.progressBar = document.getElementById('progress');
        this.status = document.getElementById('status');

        // Results elements
        this.resultsSection = document.querySelector('.results-section');
        this.stemsGrid = document.getElementById('stemsGrid');
        this.downloadAllButton = document.getElementById('downloadAll');
    }

    addEventListeners() {
        // File upload handling
        this.dropzone.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.dropzone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.dropzone.addEventListener('dragleave', () => this.handleDragLeave());
        this.dropzone.addEventListener('drop', (e) => this.handleDrop(e));

        // Process control
        this.startButton.addEventListener('click', () => this.startProcessing());
        this.downloadAllButton.addEventListener('click', () => this.downloadAllStems());

        // Options change handlers
        this.modelSelect.addEventListener('change', () => this.updateStemsOptions());
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.setCurrentFile(file);
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        event.stopPropagation();
        this.dropzone.classList.add('drag-over');
    }

    handleDragLeave() {
        this.dropzone.classList.remove('drag-over');
    }

    handleDrop(event) {
        event.preventDefault();
        event.stopPropagation();
        this.dropzone.classList.remove('drag-over');

        const file = event.dataTransfer.files[0];
        if (file && file.type.startsWith('audio/')) {
            this.setCurrentFile(file);
        } else {
            alert('Please drop an audio file');
        }
    }

    setCurrentFile(file) {
        this.currentFile = file;
        this.fileInfo.textContent = `${file.name} (${this.formatFileSize(file.size)})`;
        this.startButton.disabled = false;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    updateStemsOptions() {
        const isDemucs = this.modelSelect.value === 'demucs';
        this.stemsSelect.innerHTML = '';
        
        if (isDemucs) {
            this.stemsSelect.innerHTML = `
                <option value="6">6 Stems (Vocals, Drums, Bass, Guitar, Piano, Other)</option>
                <option value="4">4 Stems (Vocals, Drums, Bass, Other)</option>
                <option value="2">2 Stems (Vocals, Background)</option>
            `;
        } else {
            this.stemsSelect.innerHTML = `
                <option value="5">5 Stems (Vocals, Drums, Bass, Piano, Other)</option>
                <option value="4">4 Stems (Vocals, Drums, Bass, Other)</option>
                <option value="2">2 Stems (Vocals, Accompaniment)</option>
            `;
        }
    }

    async startProcessing() {
        if (!this.currentFile) return;

        this.startButton.disabled = true;
        this.progressSection.hidden = false;
        this.resultsSection.hidden = true;

        const formData = new FormData();
        formData.append('audio', this.currentFile);
        formData.append('model', this.modelSelect.value);
        formData.append('stems', this.stemsSelect.value);
        formData.append('createClip', this.createClip.checked);

        try {
            const response = await this.uploadAndProcess(formData);
            if (response.success) {
                this.showResults(response.stems);
            } else {
                throw new Error(response.error || 'Processing failed');
            }
        } catch (error) {
            alert('Error processing audio: ' + error.message);
            this.startButton.disabled = false;
        }

        this.progressSection.hidden = true;
    }

    async uploadAndProcess(formData) {
        // Simulate processing with progress updates
        return new Promise((resolve) => {
            let progress = 0;
            const interval = setInterval(() => {
                progress += 5;
                this.updateProgress(progress);
                
                if (progress >= 100) {
                    clearInterval(interval);
                    // Simulate API response
                    resolve({
                        success: true,
                        stems: this.simulateStems()
                    });
                }
            }, 500);
        });
    }

    updateProgress(percent) {
        this.progressBar.style.width = `${percent}%`;
        this.status.textContent = `Processing... ${percent}%`;
    }

    simulateStems() {
        const stems = ['vocals', 'drums', 'bass', 'piano', 'other'];
        return stems.map(stem => ({
            name: stem,
            url: `#`, // In real implementation, this would be an actual URL
            waveform: this.generateWaveformData()
        }));
    }

    generateWaveformData() {
        // Simulate waveform data for visualization
        return Array.from({length: 100}, () => Math.random());
    }

    showResults(stems) {
        this.stemsGrid.innerHTML = '';
        
        stems.forEach(stem => {
            const stemCard = this.createStemCard(stem);
            this.stemsGrid.appendChild(stemCard);
        });

        this.resultsSection.hidden = false;
    }

    createStemCard(stem) {
        const card = document.createElement('div');
        card.className = 'stem-card';
        card.innerHTML = `
            <h3>${stem.name.charAt(0).toUpperCase() + stem.name.slice(1)}</h3>
            <audio controls src="${stem.url}"></audio>
            <button class="secondary-button" onclick="downloadStem('${stem.url}', '${stem.name}')">
                Download ${stem.name}.wav
            </button>
        `;
        return card;
    }

    async downloadAllStems() {
        // In real implementation, this would create and download a ZIP file
        alert('Downloading all stems as ZIP...');
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.splitter = new SongSplitter();
});