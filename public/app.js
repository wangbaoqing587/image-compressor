class ImageCompressor {
    constructor() {
        this.selectedFiles = [];
        this.compressedImages = [];
        this.currentQuality = 75;
        this.currentFormat = 'original';

        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.qualitySlider = document.getElementById('qualitySlider');
        this.qualityValue = document.getElementById('qualityValue');
        this.formatSelect = document.getElementById('formatSelect');
        this.compressBtn = document.getElementById('compressBtn');
        this.resultsSection = document.getElementById('resultsSection');
        this.resultsContainer = document.getElementById('resultsContainer');
        this.progressSection = document.getElementById('progressSection');
        this.progressBar = document.getElementById('progressBar');
        this.progressText = document.getElementById('progressText');
        this.downloadAllBtn = document.getElementById('downloadAllBtn');
        this.presetButtons = document.querySelectorAll('.preset-btn');
    }

    bindEvents() {
        this.dropZone.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        this.dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.dropZone.addEventListener('drop', (e) => this.handleDrop(e));

        this.qualitySlider.addEventListener('input', (e) => this.handleQualityChange(e));
        this.formatSelect.addEventListener('change', (e) => this.handleFormatChange(e));
        this.compressBtn.addEventListener('click', () => this.compressImages());
        this.downloadAllBtn.addEventListener('click', () => this.downloadAll());

        this.presetButtons.forEach(btn => {
            btn.addEventListener('click', () => this.setQualityPreset(btn));
        });

        document.addEventListener('paste', (e) => this.handlePaste(e));
    }

    handleDragOver(e) {
        e.preventDefault();
        this.dropZone.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.dropZone.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.dropZone.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(file => this.isValidImage(file));
        this.addFiles(files);
    }

    handlePaste(e) {
        const items = Array.from(e.clipboardData.items);
        const files = [];
        items.forEach(item => {
            if (item.type.startsWith('image/')) {
                files.push(item.getAsFile());
            }
        });
        if (files.length > 0) {
            this.addFiles(files);
        }
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addFiles(files);
    }

    handleQualityChange(e) {
        this.currentQuality = parseInt(e.target.value);
        this.qualityValue.textContent = this.currentQuality;

        this.presetButtons.forEach(btn => {
            btn.classList.remove('active');
        });
    }

    handleFormatChange(e) {
        this.currentFormat = e.target.value;
    }

    setQualityPreset(btn) {
        const quality = parseInt(btn.dataset.quality);
        this.currentQuality = quality;
        this.qualitySlider.value = quality;
        this.qualityValue.textContent = quality;

        this.presetButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    isValidImage(file) {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
        return validTypes.includes(file.type);
    }

    addFiles(files) {
        if (files.length === 0) return;

        const maxSize = 50 * 1024 * 1024;
        const validFiles = files.filter(file => {
            if (file.size > maxSize) {
                this.showError(`${file.name} 超过 50MB 限制`);
                return false;
            }
            return true;
        });

        this.selectedFiles = [...this.selectedFiles, ...validFiles];
        this.updateUI();

        this.fileInput.value = '';
    }

    updateUI() {
        if (this.selectedFiles.length > 0) {
            this.compressBtn.disabled = false;
            const dropZoneContent = this.dropZone.querySelector('.drop-zone-content');
            dropZoneContent.innerHTML = `
                <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <h3>已选择 ${this.selectedFiles.length} 个文件</h3>
                <p>点击添加更多图片</p>
            `;
        }
    }

    async compressImages() {
        if (this.selectedFiles.length === 0) return;

        this.showProgress();
        this.resultsSection.classList.add('hidden');
        this.compressBtn.disabled = true;

        try {
            const formData = new FormData();
            this.selectedFiles.forEach(file => {
                formData.append('images', file);
            });
            formData.append('quality', this.currentQuality);
            formData.append('format', this.currentFormat);

            this.updateProgress(30, '正在压缩图片...');

            const response = await fetch('/api/compress', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || '压缩失败');
            }

            this.updateProgress(80, '正在处理结果...');

            const result = await response.json();
            this.compressedImages = result.images;

            this.updateProgress(100, '压缩完成！');

            setTimeout(() => {
                this.displayResults();
                this.hideProgress();
                this.compressBtn.disabled = false;
            }, 500);

        } catch (error) {
            console.error('压缩错误:', error);
            this.showError(error.message || '压缩过程中出现错误');
            this.hideProgress();
            this.compressBtn.disabled = false;
        }
    }

    displayResults() {
        this.resultsContainer.innerHTML = '';

        this.compressedImages.forEach((image, index) => {
            const card = this.createResultCard(image, index);
            this.resultsContainer.appendChild(card);
        });

        this.resultsSection.classList.remove('hidden');
        this.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    createResultCard(image, index) {
        const card = document.createElement('div');
        card.className = 'result-card';

        const originalSize = this.formatFileSize(image.originalSize);
        const compressedSize = this.formatFileSize(image.compressedSize);

        card.innerHTML = `
            <div class="result-header">
                <span class="result-name" title="${image.originalName}">${image.originalName}</span>
                <span class="savings-badge">节省 ${image.compressionRatio}%</span>
            </div>
            <div class="result-preview">
                <div class="preview-side">
                    <div class="preview-title">原始图片</div>
                    <img src="${image.image}" alt="原始" class="preview-image">
                    <div class="preview-info">${originalSize} · ${image.dimensions.width}×${image.dimensions.height}</div>
                </div>
                <div class="preview-side">
                    <div class="preview-title">压缩后</div>
                    <img src="${image.image}" alt="压缩后" class="preview-image">
                    <div class="preview-info">${compressedSize} · ${image.format.toUpperCase()}</div>
                </div>
            </div>
            <div class="result-actions">
                <button class="btn-download" data-index="${index}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                        <polyline points="7 10 12 15 17 10"></polyline>
                        <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                    下载
                </button>
            </div>
        `;

        const downloadBtn = card.querySelector('.btn-download');
        downloadBtn.addEventListener('click', () => this.downloadImage(index));

        return card;
    }

    downloadImage(index) {
        const image = this.compressedImages[index];
        const link = document.createElement('a');
        link.href = image.image;
        link.download = `compressed_${image.originalName}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    downloadAll() {
        if (this.compressedImages.length === 0) return;

        this.compressedImages.forEach((image, index) => {
            setTimeout(() => {
                this.downloadImage(index);
            }, index * 500);
        });
    }

    showProgress() {
        this.progressSection.classList.remove('hidden');
        this.updateProgress(0, '准备中...');
    }

    hideProgress() {
        this.progressSection.classList.add('hidden');
    }

    updateProgress(percent, text) {
        this.progressBar.style.width = `${percent}%`;
        this.progressText.textContent = text;
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ef4444;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);

        setTimeout(() => {
            errorDiv.style.opacity = '0';
            errorDiv.style.transform = 'translateY(-20px)';
            errorDiv.style.transition = 'all 0.3s ease';
            setTimeout(() => errorDiv.remove(), 300);
        }, 3000);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    new ImageCompressor();
});
