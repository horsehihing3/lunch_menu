// 메뉴 배열
let menus = ['김치찌개', '된장찌개', '비빔밥', '제육볶음', '불고기', '떡볶이', '치킨', '파스타', '햄버거'];
let isSpinning = false;

// DOM 요소
const menuInput = document.getElementById('menuInput');
const addMenuBtn = document.getElementById('addMenuBtn');
const menuList = document.getElementById('menuList');
const roulette = document.getElementById('roulette');
const spinBtn = document.getElementById('spinBtn');
const result = document.getElementById('result');
const resultModal = document.getElementById('resultModal');
const selectedMenu = document.getElementById('selectedMenu');
const closeModal = document.getElementById('closeModal');

// 초기 메뉴 리스트 렌더링
renderMenuList();
renderRoulette();

// 메뉴 추가
addMenuBtn.addEventListener('click', () => {
    const menu = menuInput.value.trim();
    if (menu && !menus.includes(menu)) {
        menus.push(menu);
        menuInput.value = '';
        renderMenuList();
        renderRoulette();
    } else if (menus.includes(menu)) {
        alert('이미 추가된 메뉴입니다.');
    }
});

// Enter 키로 메뉴 추가
menuInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addMenuBtn.click();
    }
});

// 메뉴 삭제
menuList.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-btn')) {
        const menuItem = e.target.closest('.menu-item');
        const menuText = menuItem.querySelector('span').textContent;
        menus = menus.filter(m => m !== menuText);
        renderMenuList();
        renderRoulette();
    }
});

// 메뉴 리스트 렌더링
function renderMenuList() {
    menuList.innerHTML = menus.map(menu => `
        <div class="menu-item">
            <span>${menu}</span>
            <button class="remove-btn">×</button>
        </div>
    `).join('');
}

// 룰렛 렌더링
function renderRoulette() {
    if (menus.length === 0) {
        roulette.innerHTML = '<div class="roulette-center"></div>';
        return;
    }

    const segmentAngle = 360 / menus.length;
    const radius = 250; // 룰렛 반지름 (500px / 2)
    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
        '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
        '#F8B88B', '#AED6F1', '#A9DFBF', '#F9E79F'
    ];

    // conic-gradient로 배경 생성
    let gradientStops = '';
    menus.forEach((menu, index) => {
        const startPercent = (index / menus.length) * 100;
        const endPercent = ((index + 1) / menus.length) * 100;
        const color = colors[index % colors.length];
        gradientStops += `${color} ${startPercent}%, ${color} ${endPercent}%`;
        if (index < menus.length - 1) gradientStops += ', ';
    });
    
    roulette.style.background = `conic-gradient(${gradientStops})`;

    // 텍스트 요소들 추가
    let html = '';
    menus.forEach((menu, index) => {
        const centerAngle = segmentAngle * index + segmentAngle / 2;
        const centerAngleRad = (centerAngle * Math.PI) / 180;
        
        // 텍스트 위치 계산 (중앙에서 약간 바깥쪽)
        const textDistance = radius * 0.65;
        const textX = Math.sin(centerAngleRad) * textDistance;
        const textY = -Math.cos(centerAngleRad) * textDistance;
        
        // 텍스트가 항상 상단을 향하도록 초기 각도를 저장
        html += `
            <div class="roulette-segment-text" 
                 data-angle="${centerAngle}"
                 style="left: ${250 + textX}px; top: ${250 + textY}px;">
                ${menu}
            </div>
        `;
    });
    
    html += '<div class="roulette-center"></div>';
    roulette.innerHTML = html;
}

// 모달 닫기
closeModal.addEventListener('click', () => {
    resultModal.classList.remove('show');
});

// 모달 외부 클릭 시 닫기
resultModal.addEventListener('click', (e) => {
    if (e.target === resultModal) {
        resultModal.classList.remove('show');
    }
});

// 폭죽 효과 함수
function triggerConfetti() {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        
        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
    }, 250);
}

// 회전 후 각도에서 화살표가 가리키는 메뉴 인덱스 계산
function getMenuIndexFromRotation(rotation, menuCount) {
    const segmentAngle = 360 / menuCount;
    // GSAP rotation은 시계 방향이 양수
    // 룰렛이 rotation만큼 시계 방향으로 회전했을 때
    // 화살표(0도)가 가리키는 룰렛의 원래 위치는 -rotation (반시계 방향)
    // 각도를 0~360 범위로 정규화
    let normalizedAngle = (-rotation % 360 + 360) % 360;
    // 각 메뉴는 index * segmentAngle부터 시작하므로
    const menuIndex = Math.floor(normalizedAngle / segmentAngle);
    return menuIndex % menuCount;
}

// 룰렛 돌리기
spinBtn.addEventListener('click', () => {
    if (isSpinning || menus.length === 0) return;
    
    isSpinning = true;
    spinBtn.disabled = true;
    result.textContent = '';
    result.classList.remove('show');
    resultModal.classList.remove('show');

    // 랜덤으로 선택할 메뉴 인덱스
    const selectedIndex = Math.floor(Math.random() * menus.length);
    const segmentAngle = 360 / menus.length;
    
    // 선택된 메뉴의 중앙 각도 계산
    // conic-gradient는 0도(12시 방향)부터 시작
    // 각 메뉴는 index * segmentAngle부터 시작하므로
    // 선택된 메뉴의 중앙 각도 = selectedIndex * segmentAngle + segmentAngle / 2
    const targetAngle = selectedIndex * segmentAngle + segmentAngle / 2;
    
    // 현재 각도
    const currentRotation = getCurrentRotation();
    
    // 전체 회전 수 (3~5바퀴)
    const fullRotations = 3 + Math.random() * 2;
    
    // 최종 각도 계산
    // 화살표가 상단(0도)에 고정되어 있으므로, 선택된 메뉴의 중앙이 상단(0도)에 오도록 회전
    // 룰렛이 시계 방향(양수)으로 rotation만큼 회전하면
    // 룰렛의 원래 각도 targetAngle 위치는 (targetAngle - rotation) 각도에 있음
    // 화살표는 0도를 가리키므로, targetAngle - rotation = 0이 되어야 함
    // 따라서 rotation = targetAngle이어야 함
    // 하지만 conic-gradient는 0도부터 시작하므로, 메뉴의 중앙이 화살표 아래에 오려면
    // 룰렛을 targetAngle만큼 회전시켜야 함 (시계 방향)
    // 여러 바퀴를 돌리기 위해: currentRotation + fullRotations * 360 + targetAngle
    // 단, 현재 각도에서 시작하므로: currentRotation + fullRotations * 360 + (targetAngle - (currentRotation % 360))
    // 더 간단하게: currentRotation + fullRotations * 360 + targetAngle
    const finalAngle = currentRotation + (fullRotations * 360) + targetAngle;
    
    // GSAP 애니메이션
    gsap.set(roulette, { rotation: currentRotation });
    
    // 텍스트 요소들도 함께 애니메이션 (반대 방향으로 회전하여 항상 상단을 향하도록)
    const textElements = roulette.querySelectorAll('.roulette-segment-text');
    textElements.forEach(textEl => {
        const textAngle = parseFloat(textEl.getAttribute('data-angle'));
        gsap.set(textEl, { rotation: -currentRotation });
        gsap.to(textEl, {
            rotation: -finalAngle,
            duration: 3 + Math.random() * 1,
            ease: "power2.out"
        });
    });
    
    gsap.to(roulette, {
        rotation: finalAngle,
        duration: 3 + Math.random() * 1, // 3~4초
        ease: "power2.out", // 점진적 감속
        onComplete: () => {
            // 실제로 화살표가 가리키는 메뉴 확인
            const actualSelectedIndex = getMenuIndexFromRotation(finalAngle, menus.length);
            
            // 결과 표시
            result.textContent = `오늘의 메뉴: ${menus[actualSelectedIndex]} 🎉`;
            result.classList.add('show');
            
            // 팝업 모달 표시
            selectedMenu.textContent = menus[actualSelectedIndex];
            resultModal.classList.add('show');
            
            // 폭죽 효과
            triggerConfetti();
            
            isSpinning = false;
            spinBtn.disabled = false;
        }
    });
});

// 현재 룰렛의 회전 각도 가져오기
function getCurrentRotation() {
    const transform = window.getComputedStyle(roulette).transform;
    if (transform === 'none') return 0;
    
    const values = transform.split('(')[1].split(')')[0].split(',');
    const a = values[0];
    const b = values[1];
    const angle = Math.round(Math.atan2(b, a) * (180 / Math.PI));
    return angle < 0 ? angle + 360 : angle;
}

