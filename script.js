class LibraryManager {
    constructor() {
        this.files = JSON.parse(localStorage.getItem('libraryFiles')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderFiles();
    }

    setupEventListeners() {
        document.getElementById('uploadForm').addEventListener('submit', (e) => this.handleUpload(e));
        document.getElementById('searchInput').addEventListener('input', () => this.renderFiles());
        document.getElementById('categoryFilter').addEventListener('change', () => this.renderFiles());
    }

    handleUpload(e) {
        e.preventDefault();
        
        const fileInput = document.getElementById('fileInput');
        const file = fileInput.files[0];
        
        if (!file) {
            this.showStatus('Por favor selecciona un archivo', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const fileData = {
                id: Date.now(),
                title: document.getElementById('fileTitle').value,
                description: document.getElementById('fileDescription').value,
                category: document.getElementById('fileCategory').value,
                fileName: file.name,
                fileSize: this.formatFileSize(file.size),
                fileData: e.target.result,
                uploadDate: new Date().toLocaleDateString('es-ES'),
                downloads: 0
            };

            this.files.unshift(fileData);
            this.saveFiles();
            this.renderFiles();
            document.getElementById('uploadForm').reset();
            this.showStatus('✅ Archivo subido exitosamente', 'success');
        };

        reader.readAsDataURL(file);
    }

    renderFiles() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;
        
        const filteredFiles = this.files.filter(file => {
            const matchesSearch = file.title.toLowerCase().includes(searchTerm) ||
                                file.description.toLowerCase().includes(searchTerm);
            const matchesCategory = categoryFilter === 'todos' || file.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });

        const filesList = document.getElementById('filesList');
        
        if (filteredFiles.length === 0) {
            filesList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">No se encontraron archivos</p>';
            return;
        }

        filesList.innerHTML = filteredFiles.map(file => `
            <div class="file-card">
                <span class="file-category">${file.category}</span>
                <h3 class="file-title">${file.title}</h3>
                <p class="file-description">${file.description || 'Sin descripción'}</p>
                <p style="font-size: 12px; color: #999;">📄 ${file.fileName} (${file.fileSize})</p>
                <div class="file-info">
                    <span class="file-date">📅 ${file.uploadDate}</span>
                    <a href="${file.fileData}" download="${file.fileName}" 
                       class="btn-download" onclick="library.incrementDownload(${file.id})">
                        ⬇️ Descargar
                    </a>
                </div>
            </div>
        `).join('');
    }

    incrementDownload(fileId) {
        const file = this.files.find(f => f.id === fileId);
        if (file) {
            file.downloads++;
            this.saveFiles();
        }
    }

    saveFiles() {
        localStorage.setItem('libraryFiles', JSON.stringify(this.files));
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showStatus(message, type) {
        const statusDiv = document.getElementById('uploadStatus');
        statusDiv.textContent = message;
        statusDiv.className = type;
        setTimeout(() => {
            statusDiv.textContent = '';
            statusDiv.className = '';
        }, 3000);
    }
}

const library = new LibraryManager();