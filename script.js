// ========================================
// MESA PARANORMAL
// CÂMERA + MAPA + TOKEN
// ========================================


// ========================================
// CANVAS
// ========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// ========================================
// TEMA VISUAL
// ========================================

const THEME = {
    background: "#070509",

    grid: "rgba(205, 38, 61, 0.32)",

    accent: "#fb3b53",
    accentSoft: "#fecdd3"
};


// ========================================
// MAPA
// ========================================

const mapImage = new Image();

let mapLoaded = false;

mapImage.onload = () => {
    mapLoaded = true;
};

mapImage.src = "maps/mapa-teste.png";


// ========================================
// TOKEN
// ========================================

const token = {
    image: new Image(),
    loaded: false,

    x: 0,
    y: 0,

    width: 100
};

token.image.onload = () => {
    token.loaded = true;
};

token.image.src = "assets/tokens/token-teste.png";


// ========================================
// CÂMERA
// ========================================

const camera = {
    x: 0,
    y: 0,
    zoom: 1
};

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 3;


// ========================================
// GRADE E TAMANHO DOS TOKENS
// ========================================

const GRID_SIZE = 50;

const MIN_TOKEN_SIZE = 40;
const MAX_TOKEN_SIZE = 300;
const TOKEN_SIZE_STEP = 10;


// ========================================
// TAMANHO DO CANVAS
// ========================================

function resizeCanvas() {

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


// ========================================
// FUNÇÕES AUXILIARES
// ========================================

function getTokenHeight() {

    return token.width *
        (token.image.height / token.image.width);
}

function getMouseWorldPosition(event) {

    return {
        x:
            (event.clientX - window.innerWidth / 2) /
            camera.zoom - camera.x,

        y:
            (event.clientY - window.innerHeight / 2) /
            camera.zoom - camera.y
    };
}

function getTokenScreenBounds() {

    const tokenHeight = getTokenHeight();

    return {
        x:
            window.innerWidth / 2 +
            (camera.x + token.x - token.width / 2) *
            camera.zoom,

        y:
            window.innerHeight / 2 +
            (camera.y + token.y - tokenHeight / 2) *
            camera.zoom,

        width: token.width * camera.zoom,

        height: tokenHeight * camera.zoom
    };
}

function isPointInsideToken(worldX, worldY) {

    if (!token.loaded) {
        return false;
    }

    const tokenHeight = getTokenHeight();

    return (
        worldX >= token.x - token.width / 2 &&
        worldX <= token.x + token.width / 2 &&
        worldY >= token.y - tokenHeight / 2 &&
        worldY <= token.y + tokenHeight / 2
    );
}

function changeTokenSize(amount) {

    token.width = Math.max(
        MIN_TOKEN_SIZE,
        Math.min(
            MAX_TOKEN_SIZE,
            token.width + amount
        )
    );
}


// ========================================
// BOTÕES DE TAMANHO
// ========================================

function getTokenResizeControls() {

    const bounds = getTokenScreenBounds();

    const radius = 20;

    const controlX =
        bounds.x + bounds.width + radius + 12;

    const controlY =
        bounds.y + bounds.height / 2;

    return {
        increase: {
            x: controlX,
            y: controlY - radius - 5,
            radius: radius
        },

        decrease: {
            x: controlX,
            y: controlY + radius + 5,
            radius: radius
        }
    };
}

function isPointInsideControl(mouseX, mouseY, control) {

    const distanceX = mouseX - control.x;
    const distanceY = mouseY - control.y;

    const distance =
        Math.sqrt(
            distanceX * distanceX +
            distanceY * distanceY
        );

    return distance <= control.radius;
}


// ========================================
// MOVIMENTO DA CÂMERA E TOKEN
// ========================================

let isPanningCamera = false;
let isDraggingToken = false;
let selectedToken = null;

let lastMouseX = 0;
let lastMouseY = 0;

const tokenDragOffset = {
    x: 0,
    y: 0
};

canvas.addEventListener("mousedown", (event) => {

    // Botões de tamanho
    if (
        event.button === 0 &&
        selectedToken === token &&
        token.loaded
    ) {
        const controls = getTokenResizeControls();

        if (
            isPointInsideControl(
                event.clientX,
                event.clientY,
                controls.increase
            )
        ) {
            changeTokenSize(TOKEN_SIZE_STEP);

            canvas.style.cursor = "pointer";

            return;
        }

        if (
            isPointInsideControl(
                event.clientX,
                event.clientY,
                controls.decrease
            )
        ) {
            changeTokenSize(-TOKEN_SIZE_STEP);

            canvas.style.cursor = "pointer";

            return;
        }
    }

    const mouseWorld = getMouseWorldPosition(event);

    // Botão esquerdo: selecionar e arrastar token
    if (event.button === 0) {

        if (isPointInsideToken(mouseWorld.x, mouseWorld.y)) {
            selectedToken = token;

            isDraggingToken = true;

            tokenDragOffset.x = mouseWorld.x - token.x;
            tokenDragOffset.y = mouseWorld.y - token.y;

            canvas.style.cursor = "grabbing";

            return;
        }

        selectedToken = null;
        canvas.style.cursor = "default";

        return;
    }

    // Botão direito: mover câmera
    if (event.button === 2) {
        isPanningCamera = true;

        lastMouseX = event.clientX;
        lastMouseY = event.clientY;

        canvas.style.cursor = "grabbing";
    }
});

canvas.addEventListener("mousemove", (event) => {

    // Arrastar token
    if (isDraggingToken) {
        const mouseWorld = getMouseWorldPosition(event);

        token.x = mouseWorld.x - tokenDragOffset.x;
        token.y = mouseWorld.y - tokenDragOffset.y;

        return;
    }

    // Mover câmera
    if (isPanningCamera) {
        const deltaX = event.clientX - lastMouseX;
        const deltaY = event.clientY - lastMouseY;

        camera.x += deltaX / camera.zoom;
        camera.y += deltaY / camera.zoom;

        lastMouseX = event.clientX;
        lastMouseY = event.clientY;

        return;
    }

    // Cursor nos botões de tamanho
    if (
        selectedToken === token &&
        token.loaded
    ) {
        const controls = getTokenResizeControls();

        if (
            isPointInsideControl(
                event.clientX,
                event.clientY,
                controls.increase
            ) ||
            isPointInsideControl(
                event.clientX,
                event.clientY,
                controls.decrease
            )
        ) {
            canvas.style.cursor = "pointer";

            return;
        }
    }

    // Cursor sobre token
    const mouseWorld = getMouseWorldPosition(event);

    if (isPointInsideToken(mouseWorld.x, mouseWorld.y)) {
        canvas.style.cursor = "grab";
    } else {
        canvas.style.cursor = "default";
    }
});

canvas.addEventListener("mouseup", (event) => {

    // Soltar token e encaixar na grade
    if (event.button === 0 && isDraggingToken) {
        isDraggingToken = false;

        token.x =
            Math.round(token.x / GRID_SIZE) *
            GRID_SIZE;

        token.y =
            Math.round(token.y / GRID_SIZE) *
            GRID_SIZE;
    }

    // Soltar câmera
    if (event.button === 2) {
        isPanningCamera = false;
    }
});

canvas.addEventListener("mouseleave", () => {

    isDraggingToken = false;
    isPanningCamera = false;

    canvas.style.cursor = "default";
});

canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
});


// ========================================
// ZOOM
// ========================================

canvas.addEventListener("wheel", (event) => {

    event.preventDefault();

    const mouseX = event.clientX;
    const mouseY = event.clientY;

    const worldX =
        (mouseX - window.innerWidth / 2) /
        camera.zoom - camera.x;

    const worldY =
        (mouseY - window.innerHeight / 2) /
        camera.zoom - camera.y;

    const zoomSpeed = 0.1;

    if (event.deltaY < 0) {
        camera.zoom += zoomSpeed;
    } else {
        camera.zoom -= zoomSpeed;
    }

    camera.zoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, camera.zoom)
    );

    camera.x =
        (mouseX - window.innerWidth / 2) /
        camera.zoom - worldX;

    camera.y =
        (mouseY - window.innerHeight / 2) /
        camera.zoom - worldY;

}, { passive: false });


// ========================================
// DESENHAR MAPA
// ========================================

function drawMap() {

    if (!mapLoaded) {
        return;
    }

    const screenX =
        window.innerWidth / 2 +
        (camera.x - mapImage.width / 2) *
        camera.zoom;

    const screenY =
        window.innerHeight / 2 +
        (camera.y - mapImage.height / 2) *
        camera.zoom;

    ctx.drawImage(
        mapImage,
        screenX,
        screenY,
        mapImage.width * camera.zoom,
        mapImage.height * camera.zoom
    );
}


// ========================================
// DESENHAR ATMOSFERA
// ========================================

function drawAtmosphere() {

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    ctx.save();

    ctx.fillStyle = "rgba(10, 3, 9, 0.22)";

    ctx.fillRect(
        0,
        0,
        screenWidth,
        screenHeight
    );

    const vignette = ctx.createRadialGradient(
        screenWidth / 2,
        screenHeight / 2,
        Math.min(screenWidth, screenHeight) * 0.18,

        screenWidth / 2,
        screenHeight / 2,
        Math.max(screenWidth, screenHeight) * 0.72
    );

    vignette.addColorStop(
        0,
        "rgba(0, 0, 0, 0)"
    );

    vignette.addColorStop(
        0.62,
        "rgba(10, 2, 8, 0.10)"
    );

    vignette.addColorStop(
        1,
        "rgba(4, 0, 4, 0.74)"
    );

    ctx.fillStyle = vignette;

    ctx.fillRect(
        0,
        0,
        screenWidth,
        screenHeight
    );

    ctx.restore();
}


// ========================================
// DESENHAR GRADE
// ========================================

function drawGrid() {

    const startX =
        (-camera.x * camera.zoom) %
        (GRID_SIZE * camera.zoom);

    const startY =
        (-camera.y * camera.zoom) %
        (GRID_SIZE * camera.zoom);

    ctx.beginPath();

    for (
        let x = startX;
        x < window.innerWidth;
        x += GRID_SIZE * camera.zoom
    ) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, window.innerHeight);
    }

    for (
        let y = startY;
        y < window.innerHeight;
        y += GRID_SIZE * camera.zoom
    ) {
        ctx.moveTo(0, y);
        ctx.lineTo(window.innerWidth, y);
    }

    ctx.strokeStyle = THEME.grid;
    ctx.lineWidth = 1;

    ctx.stroke();
}


// ========================================
// DESENHAR CENTRO DO MUNDO
// ========================================

function drawWorldCenter() {

    const centerX =
        window.innerWidth / 2 +
        camera.x * camera.zoom;

    const centerY =
        window.innerHeight / 2 +
        camera.y * camera.zoom;

    ctx.save();

    ctx.strokeStyle = THEME.accent;
    ctx.fillStyle = THEME.accentSoft;
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.arc(
        centerX,
        centerY,
        10,
        0,
        Math.PI * 2
    );

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(centerX - 16, centerY);
    ctx.lineTo(centerX + 16, centerY);

    ctx.moveTo(centerX, centerY - 16);
    ctx.lineTo(centerX, centerY + 16);

    ctx.stroke();

    ctx.beginPath();

    ctx.arc(
        centerX,
        centerY,
        3,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
}


// ========================================
// DESENHAR TOKEN
// ========================================

function drawToken() {

    if (!token.loaded) {
        return;
    }

    const bounds = getTokenScreenBounds();

    ctx.drawImage(
        token.image,
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height
    );
}


// ========================================
// DESENHAR SELEÇÃO
// ========================================

function drawTokenSelection() {

    if (selectedToken !== token || !token.loaded) {
        return;
    }

    const bounds = getTokenScreenBounds();

    ctx.save();

    ctx.strokeStyle = THEME.accent;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);

    ctx.strokeRect(
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height
    );

    ctx.restore();
}


// ========================================
// DESENHAR BOTÕES DE TAMANHO
// ========================================

function drawResizeButton(control, text) {

    ctx.save();

    ctx.beginPath();

    ctx.arc(
        control.x,
        control.y,
        control.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#230911";
    ctx.fill();

    ctx.strokeStyle = THEME.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = THEME.accentSoft;
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(
        text,
        control.x,
        control.y
    );

    ctx.restore();
}

function drawTokenResizeControls() {

    if (selectedToken !== token || !token.loaded) {
        return;
    }

    const controls = getTokenResizeControls();

    drawResizeButton(controls.increase, "+");
    drawResizeButton(controls.decrease, "−");
}


// ========================================
// DETALHES NOS CANTOS
// ========================================

function drawCornerMarks() {

    const margin = 18;
    const size = 24;

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    ctx.save();

    ctx.strokeStyle = "rgba(251, 59, 83, 0.72)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    // Canto superior esquerdo
    ctx.moveTo(margin, margin + size);
    ctx.lineTo(margin, margin);
    ctx.lineTo(margin + size, margin);

    // Canto superior direito
    ctx.moveTo(screenWidth - margin - size, margin);
    ctx.lineTo(screenWidth - margin, margin);
    ctx.lineTo(screenWidth - margin, margin + size);

    // Canto inferior esquerdo
    ctx.moveTo(margin, screenHeight - margin - size);
    ctx.lineTo(margin, screenHeight - margin);
    ctx.lineTo(margin + size, screenHeight - margin);

    // Canto inferior direito
    ctx.moveTo(
        screenWidth - margin - size,
        screenHeight - margin
    );

    ctx.lineTo(
        screenWidth - margin,
        screenHeight - margin
    );

    ctx.lineTo(
        screenWidth - margin,
        screenHeight - margin - size
    );

    ctx.stroke();

    ctx.restore();
}


// ========================================
// LOOP PRINCIPAL
// ========================================

function draw() {

    ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    ctx.fillStyle = THEME.background;

    ctx.fillRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    drawMap();
    drawAtmosphere();
    drawGrid();
    drawWorldCenter();

    drawToken();
    drawTokenSelection();
    drawTokenResizeControls();

    drawCornerMarks();

    requestAnimationFrame(draw);
}

draw();