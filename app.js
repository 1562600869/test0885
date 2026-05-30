(function() {
    'use strict';

    const STORAGE_KEY = 'watercolor_paints';
    const VALID_BRANDS = ['史明克', '丹尼尔史密斯', '荷尔拜因', '温莎牛顿', '其他'];
    const VALID_TRANSPARENCIES = ['透明', '半透明', '不透明'];
    const VALID_GRANULATIONS = ['有', '轻微', '无'];
    const HEX_COLOR_REGEX = /^#[A-Fa-f0-9]{6}$/;

    let paints = [];
    let circlePositions = [];
    let canvas, ctx;

    function init() {
        loadPaints();
        initCanvas();
        initForm();
        initSearch();
        initModal();
        renderColorWall();
        updateStats();
        
        if (paints.length === 0) {
            addSampleData();
        }
    }

    function addSampleData() {
        const samplePaints = [
            { brand: '史明克', colorName: '普鲁士蓝', colorSeries: '蓝色系', hexColor: '#1E3A5F', transparency: '半透明', granulation: '轻微', rating: 5 },
            { brand: '史明克', colorName: '镉黄', colorSeries: '黄色系', hexColor: '#FFD700', transparency: '不透明', granulation: '无', rating: 4 },
            { brand: '丹尼尔史密斯', colorName: '喹吖啶酮玫瑰', colorSeries: '红色系', hexColor: '#E30B5C', transparency: '透明', granulation: '无', rating: 5 },
            { brand: '丹尼尔史密斯', colorName: '群青蓝', colorSeries: '蓝色系', hexColor: '#4169E1', transparency: '半透明', granulation: '有', rating: 5 },
            { brand: '荷尔拜因', colorName: '永久绿', colorSeries: '绿色系', hexColor: '#228B22', transparency: '半透明', granulation: '无', rating: 4 },
            { brand: '温莎牛顿', colorName: '熟赭', colorSeries: '土色系', hexColor: '#8B4513', transparency: '半透明', granulation: '有', rating: 4 },
            { brand: '温莎牛顿', colorName: '钴蓝', colorSeries: '蓝色系', hexColor: '#0047AB', transparency: '半透明', granulation: '轻微', rating: 3 }
        ];
        
        paints = samplePaints;
        savePaints();
        renderColorWall();
        updateStats();
    }

    function loadPaints() {
        const stored = localStorage.getItem(STORAGE_KEY);
        paints = stored ? JSON.parse(stored) : [];
    }

    function savePaints() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(paints));
    }

    function initCanvas() {
        canvas = document.getElementById('colorWall');
        ctx = canvas.getContext('2d');
        resizeCanvas();
        window.addEventListener('resize', () => {
            resizeCanvas();
            renderColorWall();
        });
        canvas.addEventListener('click', handleCanvasClick);
    }

    function resizeCanvas() {
        const container = canvas.parentElement;
        const width = container.clientWidth - 40;
        canvas.width = width;
        canvas.style.width = width + 'px';
    }

    function showFieldError(inputEl, errorEl, message) {
        errorEl.textContent = message;
        inputEl.classList.add('invalid');
    }

    function clearFieldError(inputEl, errorEl) {
        errorEl.textContent = '';
        inputEl.classList.remove('invalid');
    }

    function initForm() {
        const form = document.getElementById('paintForm');
        const colorPicker = document.getElementById('colorPicker');
        const hexColorInput = document.getElementById('hexColor');
        const hexColorError = document.getElementById('hexColorError');
        const brandInput = document.getElementById('brand');
        const transparencyInput = document.getElementById('transparency');
        const transparencyError = document.getElementById('transparencyError');
        const granulationInput = document.getElementById('granulation');
        const granulationError = document.getElementById('granulationError');
        const ratingStars = document.querySelectorAll('.rating-input .star');
        const ratingInput = document.getElementById('rating');

        colorPicker.addEventListener('input', function() {
            hexColorInput.value = this.value;
            clearFieldError(hexColorInput, hexColorError);
        });

        hexColorInput.addEventListener('input', function() {
            if (HEX_COLOR_REGEX.test(this.value)) {
                colorPicker.value = this.value;
                clearFieldError(hexColorInput, hexColorError);
            } else {
                showFieldError(hexColorInput, hexColorError, '请输入 # 加 6 位十六进制字符，如 #FF5733');
            }
        });

        brandInput.addEventListener('change', function() {
            if (VALID_BRANDS.indexOf(this.value) === -1) {
                showFieldError(this, document.createElement('div'), '品牌值不合法');
            }
        });

        transparencyInput.addEventListener('change', function() {
            if (VALID_TRANSPARENCIES.indexOf(this.value) === -1) {
                showFieldError(this, transparencyError, '透明度值不合法');
            } else {
                clearFieldError(this, transparencyError);
            }
        });

        granulationInput.addEventListener('change', function() {
            if (VALID_GRANULATIONS.indexOf(this.value) === -1) {
                showFieldError(this, granulationError, '粒化值不合法');
            } else {
                clearFieldError(this, granulationError);
            }
        });

        ratingStars.forEach(star => {
            star.addEventListener('click', function() {
                const value = parseInt(this.dataset.value);
                ratingInput.value = value;
                updateRatingDisplay(value);
            });
            
            star.addEventListener('mouseenter', function() {
                const value = parseInt(this.dataset.value);
                highlightStars(value);
            });
        });

        document.querySelector('.rating-input').addEventListener('mouseleave', function() {
            highlightStars(parseInt(ratingInput.value));
        });

        updateRatingDisplay(3);

        form.addEventListener('submit', function(e) {
            e.preventDefault();

            let valid = true;

            const brand = brandInput.value;
            if (VALID_BRANDS.indexOf(brand) === -1) {
                showFieldError(brandInput, document.createElement('div'), '品牌值不合法');
                valid = false;
            }

            const transparency = transparencyInput.value;
            if (VALID_TRANSPARENCIES.indexOf(transparency) === -1) {
                showFieldError(transparencyInput, transparencyError, '透明度值不合法');
                valid = false;
            } else {
                clearFieldError(transparencyInput, transparencyError);
            }

            const granulation = granulationInput.value;
            if (VALID_GRANULATIONS.indexOf(granulation) === -1) {
                showFieldError(granulationInput, granulationError, '粒化值不合法');
                valid = false;
            } else {
                clearFieldError(granulationInput, granulationError);
            }

            const hexColor = hexColorInput.value.trim();
            if (!HEX_COLOR_REGEX.test(hexColor)) {
                showFieldError(hexColorInput, hexColorError, '请输入 # 加 6 位十六进制字符，如 #FF5733');
                valid = false;
            } else {
                clearFieldError(hexColorInput, hexColorError);
            }

            if (!valid) return;
            
            const paint = {
                id: Date.now(),
                brand: brand,
                colorName: document.getElementById('colorName').value,
                colorSeries: document.getElementById('colorSeries').value,
                hexColor: hexColor,
                transparency: transparency,
                granulation: granulation,
                rating: parseInt(ratingInput.value)
            };

            paints.push(paint);
            savePaints();
            renderColorWall();
            updateStats();
            form.reset();
            updateRatingDisplay(3);
            ratingInput.value = 3;
            colorPicker.value = '#4A90D9';
            hexColorInput.value = '#4A90D9';
        });
    }

    function updateRatingDisplay(value) {
        highlightStars(value);
    }

    function highlightStars(value) {
        const stars = document.querySelectorAll('.rating-input .star');
        stars.forEach((star, index) => {
            if (index < value) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    function initSearch() {
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', function() {
            renderColorWall(this.value);
        });
    }

    function initModal() {
        const modal = document.getElementById('modal');
        const closeBtn = modal.querySelector('.close');
        const closeModalBtn = document.createElement('button');
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    function closeModal() {
        document.getElementById('modal').style.display = 'none';
    }

    function calcLayout(filteredPaints) {
        const grouped = {};
        VALID_BRANDS.forEach(brand => {
            grouped[brand] = filteredPaints.filter(p => p.brand === brand);
        });

        const padding = 20;
        const circleRadius = 35;
        const circleSpacing = 20;
        const brandTitleHeight = 40;
        const sectionSpacing = 30;
        const labelHeight = 20;
        const starHeight = 16;

        const maxCirclesPerRow = Math.max(1, Math.floor((canvas.width - padding * 2) / (circleRadius * 2 + circleSpacing)));

        let currentY = padding;
        let hasContent = false;

        const brandLayouts = [];

        VALID_BRANDS.forEach(brand => {
            const brandPaints = grouped[brand];
            if (brandPaints.length === 0) return;
            hasContent = true;

            const rows = Math.ceil(brandPaints.length / maxCirclesPerRow);
            const sectionHeight = brandTitleHeight + rows * (circleRadius * 2 + circleSpacing) + sectionSpacing;

            brandLayouts.push({
                brand: brand,
                paints: brandPaints,
                startY: currentY,
                rows: rows
            });

            currentY += sectionHeight;
        });

        const totalHeight = Math.max(currentY + padding, 400);

        return {
            grouped: grouped,
            hasContent: hasContent,
            totalHeight: totalHeight,
            brandLayouts: brandLayouts,
            maxCirclesPerRow: maxCirclesPerRow,
            padding: padding,
            circleRadius: circleRadius,
            circleSpacing: circleSpacing,
            brandTitleHeight: brandTitleHeight,
            sectionSpacing: sectionSpacing,
            labelHeight: labelHeight,
            starHeight: starHeight
        };
    }

    function renderColorWall(searchQuery) {
        searchQuery = searchQuery || '';
        const filteredPaints = searchQuery 
            ? paints.filter(p => p.colorName.toLowerCase().includes(searchQuery.toLowerCase()))
            : paints;

        const layout = calcLayout(filteredPaints);

        canvas.height = layout.totalHeight;
        canvas.style.height = layout.totalHeight + 'px';

        circlePositions = [];
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!layout.hasContent) {
            drawEmptyState(searchQuery);
            return;
        }

        layout.brandLayouts.forEach(function(bl) {
            ctx.font = 'bold 18px "PingFang SC", sans-serif';
            ctx.fillStyle = '#5a4a3a';
            ctx.textAlign = 'left';
            ctx.fillText(bl.brand + ' (' + bl.paints.length + ')', layout.padding, bl.startY + 25);

            let circleIndex = 0;
            for (let row = 0; row < bl.rows; row++) {
                for (let col = 0; col < layout.maxCirclesPerRow && circleIndex < bl.paints.length; col++) {
                    const paint = bl.paints[circleIndex];
                    const x = layout.padding + layout.circleRadius + col * (layout.circleRadius * 2 + layout.circleSpacing);
                    const y = bl.startY + layout.brandTitleHeight + layout.circleRadius + row * (layout.circleRadius * 2 + layout.circleSpacing);

                    drawColorCircle(x, y, layout.circleRadius, paint);

                    circlePositions.push({
                        x: x,
                        y: y,
                        radius: layout.circleRadius,
                        paint: paint
                    });

                    circleIndex++;
                }
            }
        });
    }

    function drawColorCircle(x, y, radius, paint) {
        const gradient = ctx.createRadialGradient(x - radius / 3, y - radius / 3, 0, x, y, radius);
        gradient.addColorStop(0, lightenColor(paint.hexColor, 30));
        gradient.addColorStop(0.7, paint.hexColor);
        gradient.addColorStop(1, darkenColor(paint.hexColor, 20));

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = '11px "PingFang SC", sans-serif';
        ctx.fillStyle = getContrastColor(paint.hexColor);
        ctx.textAlign = 'center';
        
        const displayName = paint.colorName.length > 4 
            ? paint.colorName.substring(0, 4) + '...' 
            : paint.colorName;
        ctx.fillText(displayName, x, y + radius + 16);

        ctx.font = '14px Arial';
        ctx.fillStyle = '#f5a623';
        ctx.fillText('★'.repeat(paint.rating), x, y - radius - 8);
    }

    function drawEmptyState(searchQuery) {
        ctx.font = '64px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ccc';
        ctx.fillText('🎨', canvas.width / 2, 150);

        ctx.font = '18px "PingFang SC", sans-serif';
        ctx.fillStyle = '#999';
        if (searchQuery) {
            ctx.fillText('没有找到匹配的颜色', canvas.width / 2, 200);
            ctx.fillText('试试其他关键词吧', canvas.width / 2, 230);
        } else {
            ctx.fillText('还没有添加任何颜料', canvas.width / 2, 200);
            ctx.fillText('在左侧表单添加你的第一支颜料吧！', canvas.width / 2, 230);
        }
    }

    function handleCanvasClick(e) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        for (const circle of circlePositions) {
            const distance = Math.sqrt(Math.pow(x - circle.x, 2) + Math.pow(y - circle.y, 2));
            if (distance <= circle.radius) {
                showPaintDetail(circle.paint);
                return;
            }
        }
    }

    function showPaintDetail(paint) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modalBody');

        modalBody.innerHTML = `
            <div class="modal-body">
                <div class="color-detail-header">
                    <div class="color-circle-large" style="background: ${paint.hexColor}"></div>
                    <div class="color-info">
                        <h2>${paint.colorName}</h2>
                        <div class="brand">${paint.brand}</div>
                    </div>
                </div>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>颜色系列</label>
                        <div class="value">${paint.colorSeries || '-'}</div>
                    </div>
                    <div class="detail-item">
                        <label>十六进制颜色</label>
                        <div class="value">${paint.hexColor.toUpperCase()}</div>
                    </div>
                    <div class="detail-item">
                        <label>透明度</label>
                        <div class="value">${paint.transparency}</div>
                    </div>
                    <div class="detail-item">
                        <label>粒化</label>
                        <div class="value">${paint.granulation}</div>
                    </div>
                    <div class="detail-item">
                        <label>评分</label>
                        <div class="value rating-display">${'★'.repeat(paint.rating)}${'☆'.repeat(5 - paint.rating)}</div>
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="btn-delete" onclick="deletePaint(${paint.id})">删除</button>
                    <button class="btn-close" onclick="closeModal()">关闭</button>
                </div>
            </div>
        `;

        modal.style.display = 'block';
    }

    window.deletePaint = function(id) {
        if (confirm('确定要删除这个颜料记录吗？')) {
            paints = paints.filter(p => p.id !== id);
            savePaints();
            renderColorWall();
            updateStats();
            closeModal();
        }
    };

    window.closeModal = closeModal;

    function updateStats() {
        const statsContainer = document.getElementById('stats');
        const total = paints.length;
        
        const brandCounts = {};
        paints.forEach(p => {
            brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
        });

        let html = `<div class="stats-item"><span class="label">颜料总数</span><span class="count">${total}</span></div>`;

        VALID_BRANDS.forEach(brand => {
            const count = brandCounts[brand] || 0;
            html += `<div class="stats-item"><span class="label">${brand}</span><span class="count">${count}</span></div>`;
        });

        const avgRating = total > 0 
            ? (paints.reduce((sum, p) => sum + p.rating, 0) / total).toFixed(1) 
            : 0;
        html += `<div class="stats-item"><span class="label">平均评分</span><span class="count">${avgRating}</span></div>`;

        statsContainer.innerHTML = html;
    }

    function lightenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }

    function darkenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }

    function getContrastColor(hex) {
        const num = parseInt(hex.replace('#', ''), 16);
        const R = num >> 16;
        const G = (num >> 8) & 0x00FF;
        const B = num & 0x0000FF;
        const brightness = (R * 299 + G * 587 + B * 114) / 1000;
        return brightness > 128 ? '#333' : '#fff';
    }

    document.addEventListener('DOMContentLoaded', init);
})();
