// Тропический WebP Конвертер
class TropicalWebPConverter {
    constructor() {
        this.filesToConvert = [];
        this.quality = 80;
        this.isConverting = false;
        
        this.initializeElements();
        this.setupEventListeners();
        this.setupParallax();
        this.showNotification('🌴 Добро пожаловать в тропический конвертер!', 'success');
    }

    // Инициализация элементов
    initializeElements() {
        this.dropZone = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.selectFilesBtn = document.getElementById('selectFilesBtn');
        this.qualitySlider = document.getElementById('qualitySlider');
        this.qualityValue = document.getElementById('qualityValue');
        this.convertBtn = document.getElementById('convertBtn');
        this.openFolderBtn = document.getElementById('openFolderBtn');
        this.progressFill = document.getElementById('progressFill');
        this.statusText = document.getElementById('statusText');
        this.backgroundVideo = document.querySelector('.background-video');
        this.backgroundImage = document.getElementById('backgroundImage');
        this.notification = document.getElementById('notification');
        
        // Слои параллакса
        this.parallaxLayer1 = document.getElementById('parallaxLayer1');
        this.parallaxLayer2 = document.getElementById('parallaxLayer2');
        this.parallaxLayer3 = document.getElementById('parallaxLayer3');
        
        // Переменные для плавного параллакса
        this.currentMouseX = 0;
        this.currentMouseY = 0;
        this.targetMouseX = 0;
        this.targetMouseY = 0;
        this.isParallaxActive = false;
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        // Кнопка выбора файлов
        this.selectFilesBtn.addEventListener('click', () => this.fileInput.click());
        
        // Выбор файлов
        this.fileInput.addEventListener('change', (e) => this.handleFileSelection(e));
        
        // Слайдер качества
        this.qualitySlider.addEventListener('input', (e) => this.updateQuality(e.target.value));
        
        // Кнопка конвертации
        this.convertBtn.addEventListener('click', () => this.convertFiles());
        
        // Кнопка открытия папки
        this.openFolderBtn.addEventListener('click', () => this.openOutputFolder());
        
        // Drag & Drop
        this.setupDragAndDrop();
        
        // Обработка ошибок
        window.addEventListener('error', (e) => this.handleError(e));
        
        // Оптимизированные события мыши для параллакса
        this.setupOptimizedMouseEvents();
        this.setupVideoEvents();
    }

    // Оптимизированные события мыши для плавного параллакса
    setupOptimizedMouseEvents() {
        let ticking = false;
        
        const updateParallax = () => {
            this.updateParallaxPosition();
            ticking = false;
        };
        
        document.addEventListener('mousemove', (e) => {
            this.targetMouseX = e.clientX;
            this.targetMouseY = e.clientY;
            
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        });
        
        // Запуск анимации параллакса
        this.startParallaxAnimation();
    }

    // Запуск анимации параллакса
    startParallaxAnimation() {
        const animateParallax = () => {
            if (this.isParallaxActive) {
                this.updateParallaxPosition();
            }
            requestAnimationFrame(animateParallax);
        };
        
        this.isParallaxActive = true;
        animateParallax();
    }

    // Обновление позиции параллакса с плавной интерполяцией
    updateParallaxPosition() {
        // Плавная интерполяция для текущей позиции мыши
        this.currentMouseX += (this.targetMouseX - this.currentMouseX) * 0.1;
        this.currentMouseY += (this.targetMouseY - this.currentMouseY) * 0.1;
        
        // Вычисляем смещения для разных слоев
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        // Основное изображение (быстрое движение)
        const offsetX = (this.currentMouseX - centerX) * 0.02;
        const offsetY = (this.currentMouseY - centerY) * 0.02;
        
        // Слой 1 (средняя скорость)
        const offsetX1 = (this.currentMouseX - centerX) * 0.015;
        const offsetY1 = (this.currentMouseY - centerY) * 0.015;
        
        // Слой 2 (медленная скорость)
        const offsetX2 = (this.currentMouseX - centerX) * 0.01;
        const offsetY2 = (this.currentMouseY - centerY) * 0.01;
        
        // Слой 3 (очень медленная скорость)
        const offsetX3 = (this.currentMouseX - centerX) * 0.005;
        const offsetY3 = (this.currentMouseY - centerY) * 0.005;
        
        // Применяем трансформации
        if (this.backgroundVideo) {
            this.backgroundVideo.style.setProperty('--mouse-x', `${offsetX}px`);
            this.backgroundVideo.style.setProperty('--mouse-y', `${offsetY}px`);
            this.backgroundVideo.classList.add('parallax');
        }
        
        if (this.backgroundImage) {
            this.backgroundImage.style.setProperty('--mouse-x', `${offsetX}px`);
            this.backgroundImage.style.setProperty('--mouse-y', `${offsetY}px`);
            this.backgroundImage.classList.add('parallax');
        }
        
        if (this.parallaxLayer1) {
            this.parallaxLayer1.style.setProperty('--mouse-x-1', `${offsetX1}px`);
            this.parallaxLayer1.style.setProperty('--mouse-y-1', `${offsetY1}px`);
        }
        
        if (this.parallaxLayer2) {
            this.parallaxLayer2.style.setProperty('--mouse-x-2', `${offsetX2}px`);
            this.parallaxLayer2.style.setProperty('--mouse-y-2', `${offsetY2}px`);
        }
        
        if (this.parallaxLayer3) {
            this.parallaxLayer3.style.setProperty('--mouse-x-3', `${offsetX3}px`);
            this.parallaxLayer3.style.setProperty('--mouse-y-3', `${offsetY3}px`);
        }
    }

    // Настройка событий видео
    setupVideoEvents() {
        if (this.backgroundVideo) {
            // Обработка успешной загрузки видео
            this.backgroundVideo.addEventListener('loadeddata', () => {
                console.log('Фоновое видео загружено успешно');
                this.backgroundVideo.style.opacity = '1';
            });
            
            // Обработка ошибок видео
            this.backgroundVideo.addEventListener('error', (e) => {
                console.warn('Ошибка загрузки видео, используем fallback изображение');
                this.showFallbackImage();
            });
            
            // Обработка окончания видео (для зацикливания)
            this.backgroundVideo.addEventListener('ended', () => {
                this.backgroundVideo.currentTime = 0;
                this.backgroundVideo.play().catch(e => console.log('Автовоспроизведение заблокировано'));
            });
            
            // Обработка паузы (если браузер заблокировал автовоспроизведение)
            this.backgroundVideo.addEventListener('pause', () => {
                if (!this.backgroundVideo.ended) {
                    this.backgroundVideo.play().catch(e => console.log('Не удалось возобновить воспроизведение'));
                }
            });
        }
    }
    
    // Показать fallback изображение
    showFallbackImage() {
        if (this.backgroundImage) {
            this.backgroundImage.style.display = 'block';
            this.backgroundImage.style.opacity = '1';
        }
    }

    // Настройка параллакса (устаревший метод, заменен на оптимизированный)
    setupParallax() {
        // Этот метод больше не используется, но оставлен для совместимости
        console.log('Параллакс настроен через оптимизированные события мыши');
    }

    // Настройка Drag & Drop
    setupDragAndDrop() {
        this.dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.dropZone.classList.add('drag-over');
        });

        this.dropZone.addEventListener('dragleave', () => {
            this.dropZone.classList.remove('drag-over');
        });

        this.dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.dropZone.classList.remove('drag-over');
            this.handleDroppedFiles(e.dataTransfer.files);
        });
    }

    // Обработка выбора файлов
    handleFileSelection(event) {
        const files = Array.from(event.target.files);
        this.addFiles(files);
    }

    // Обработка перетаскивания файлов
    handleDroppedFiles(files) {
        const fileArray = Array.from(files);
        this.addFiles(fileArray);
    }

    // Добавление файлов
    addFiles(files) {
        const imageFiles = files.filter(file => file.type.startsWith('image/'));
        
        if (imageFiles.length === 0) {
            this.showNotification('❌ Пожалуйста, выберите изображения!', 'error');
            return;
        }

        this.filesToConvert = imageFiles;
        this.convertBtn.disabled = false;
        this.updateStatus(`Выбрано файлов: ${imageFiles.length}`);
        this.progressFill.style.width = '0%';
        
        this.showNotification(`✅ Выбрано ${imageFiles.length} изображений`, 'success');
    }

    // Обновление качества
    updateQuality(value) {
        this.quality = parseInt(value);
        this.qualityValue.textContent = `Качество: ${this.quality}%`;
    }

    // Конвертация файлов
    async convertFiles() {
        if (this.filesToConvert.length === 0) {
            this.showNotification('❌ Сначала выберите файлы для конвертации!', 'error');
            return;
        }

        if (this.isConverting) return;

        this.isConverting = true;
        this.convertBtn.disabled = true;
        this.updateStatus('Конвертация...');
        
        let successCount = 0;
        const totalFiles = this.filesToConvert.length;

        try {
            for (let i = 0; i < totalFiles; i++) {
                const file = this.filesToConvert[i];
                const progress = ((i + 1) / totalFiles) * 100;
                
                this.updateProgress(progress);
                this.updateStatus(`Конвертация ${i + 1}/${totalFiles}: ${file.name}`);
                
                try {
                    await this.convertSingleFile(file);
                    successCount++;
                } catch (error) {
                    console.error(`Ошибка конвертации ${file.name}:`, error);
                    this.showNotification(`❌ Ошибка с ${file.name}`, 'error');
                }
                
                // Небольшая задержка для плавности
                await this.delay(100);
            }

            this.updateProgress(100);
            this.updateStatus(`Готово! Успешно: ${successCount}/${totalFiles}`);
            this.showNotification(`🎉 Успешно конвертировано: ${successCount}/${totalFiles}`, 'success');
            
        } catch (error) {
            this.handleError(error);
        } finally {
            this.isConverting = false;
            this.convertBtn.disabled = false;
        }
    }

    // Конвертация одного файла
    async convertSingleFile(file) {
        return new Promise((resolve, reject) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                try {
                    // Устанавливаем размеры canvas
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    // Рисуем изображение
                    ctx.drawImage(img, 0, 0);
                    
                    // Конвертируем в WebP
                    canvas.toBlob((blob) => {
                        if (blob) {
                            // Создаем ссылку для скачивания
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = file.name.replace(/\.[^/.]+$/, '.webp');
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                            resolve();
                        } else {
                            reject(new Error('Ошибка создания WebP'));
                        }
                    }, 'image/webp', this.quality / 100);
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = () => reject(new Error('Ошибка загрузки изображения'));
            img.src = URL.createObjectURL(file);
        });
    }

    // Обновление прогресса
    updateProgress(percentage) {
        this.progressFill.style.width = `${percentage}%`;
    }

    // Обновление статуса
    updateStatus(text) {
        this.statusText.textContent = text;
    }

    // Открытие папки вывода (в браузере это скачивание)
    openOutputFolder() {
        this.showNotification('📂 В браузере файлы скачиваются автоматически', 'success');
    }

    // Показ уведомлений
    showNotification(message, type = 'success') {
        this.notification.textContent = message;
        this.notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            this.notification.classList.remove('show');
        }, 3000);
    }

    // Обработка ошибок
    handleError(error) {
        console.error('Ошибка:', error);
        this.showNotification(`❌ Произошла ошибка: ${error.message}`, 'error');
    }

    // Задержка
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Анимации и дополнительные эффекты
class TropicalEffects {
    constructor() {
        this.setupParticleEffects();
        this.setupHoverEffects();
    }

    // Настройка эффектов частиц
    setupParticleEffects() {
        // Создаем анимированные листья
        this.createFallingLeaves();
        
        // Создаем солнечные лучи
        this.createSunRays();
    }

    // Создание падающих листьев
    createFallingLeaves() {
        const leaves = ['🍃', '🌿', '🍂', '🌱'];
        
        setInterval(() => {
            if (Math.random() > 0.7) {
                this.createLeaf(leaves[Math.floor(Math.random() * leaves.length)]);
            }
        }, 2000);
    }

    // Создание одного листа
    createLeaf(emoji) {
        const leaf = document.createElement('div');
        leaf.textContent = emoji;
        leaf.style.cssText = `
            position: fixed;
            top: -50px;
            left: ${Math.random() * window.innerWidth}px;
            font-size: 2rem;
            z-index: 1;
            pointer-events: none;
            animation: fall 8s linear forwards;
        `;
        
        document.body.appendChild(leaf);
        
        setTimeout(() => {
            if (leaf.parentNode) {
                leaf.parentNode.removeChild(leaf);
            }
        }, 8000);
    }

    // Создание солнечных лучей
    createSunRays() {
        const rays = document.createElement('div');
        rays.className = 'sun-rays';
        rays.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 0;
            background: radial-gradient(circle at 20% 20%, rgba(255, 255, 0, 0.1) 0%, transparent 50%);
            animation: sunRays 10s ease-in-out infinite;
        `;
        
        document.body.appendChild(rays);
    }

    // Настройка эффектов при наведении
    setupHoverEffects() {
        // Добавляем эффект пульсации для кнопок
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                button.style.animation = 'pulse 0.6s ease-in-out';
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.animation = '';
            });
        });
    }
}

// CSS анимации
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        0% {
            transform: translateY(-50px) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(${window.innerHeight + 50}px) rotate(360deg);
            opacity: 0;
        }
    }
    
    @keyframes sunRays {
        0%, 100% {
            opacity: 0.1;
            transform: scale(1);
        }
        50% {
            opacity: 0.2;
            transform: scale(1.1);
        }
    }
    
    @keyframes pulse {
        0% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
        100% {
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    // Создаем конвертер
    window.converter = new TropicalWebPConverter();
    
    // Создаем эффекты
    window.effects = new TropicalEffects();
    
    console.log('🌴 Тропический WebP Конвертер загружен!');
});

// Обработка ошибок загрузки изображения
window.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        console.warn('Фоновое изображение не загружено, используем градиентный фон');
        document.body.style.background = 'linear-gradient(135deg, #1e3a2a 0%, #3d7a5d 50%, #5dba8d 100%)';
    }
});
