// Data sektor pada roda
const sectors = [
    { color: "#4855fe", text: "#ffffff", label: "Sticker" },
    { color: "#ffe537", text: "#ffffff", label: "Permen" },
    { color: "#4855fe", text: "#ffffff", label: "Sticker 2X" },
    { color: "#ffe537", text: "#ffffff", label: "Sticker + Permen" },
];

// Event manager
const events = {
    listeners: {},
    addListener: function (eventName, fn) {
        this.listeners[eventName] = this.listeners[eventName] || [];
        this.listeners[eventName].push(fn);
    },
    fire: function (eventName, ...args) {
        if (this.listeners[eventName]) {
            for (let fn of this.listeners[eventName]) {
                fn(...args);
            }
        }
    },
};

// Random untuk kecepatan spin
const rand = (m, M) => Math.random() * (M - m) + m;
const tot = sectors.length;
const spinEl = document.querySelector("#spin");
const ctx = document.querySelector("#wheel").getContext("2d");
const dia = ctx.canvas.width;
const rad = dia / 2;
const PI = Math.PI;
const TAU = 2 * PI;
const arc = TAU / sectors.length;

const friction = 0.991; // Friksi
let angVel = 0; // Kecepatan sudut
let ang = 0; // Sudut dalam radian

let spinButtonClicked = false; // Flag untuk menghindari spin otomatis

// Mendapatkan index sektor
const getIndex = () => Math.floor(tot - (ang / TAU) * tot) % tot;

// Menggambar sektor roda
function drawSector(sector, i) {
    const ang = arc * i;
    ctx.save();

    // Warna sektor
    ctx.beginPath();
    ctx.fillStyle = sector.color;
    ctx.moveTo(rad, rad);
    ctx.arc(rad, rad, rad, ang, ang + arc);
    ctx.lineTo(rad, rad);
    ctx.fill();

    // Teks sektor
    ctx.translate(rad, rad);
    ctx.rotate(ang + arc / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = sector.text;
    ctx.font = "bold 30px 'Lato', sans-serif";
    ctx.fillText(sector.label, rad - 10, 10);
    ctx.restore();
}

// Rotasi roda
function rotate() {
    const sector = sectors[getIndex()];
    ctx.canvas.style.transform = `rotate(${ang - PI / 2}rad)`;

    spinEl.textContent = !angVel ? "SPIN" : sector.label;
    spinEl.style.background = sector.color;
    spinEl.style.color = sector.text;
}

// Frame perputaran
function frame() {
    if (!angVel && spinButtonClicked) {
        const finalSector = sectors[getIndex()];
        events.fire("spinEnd", finalSector);
        spinButtonClicked = false;
        return;
    }

    angVel *= friction;
    if (angVel < 0.002) angVel = 0;
    ang += angVel;
    ang %= TAU;
    rotate();
}

// Fungsi mesin spin
function engine() {
    frame();
    requestAnimationFrame(engine);
}

// Inisialisasi roda
function init() {
    sectors.forEach(drawSector);
    rotate(); 
    engine();

    spinEl.addEventListener("click", () => {
        if (!angVel) angVel = rand(0.25, 0.45);
        spinButtonClicked = true;
    });
}

// Buka pop-up
const openSpinBtn = document.getElementById("open-spin-btn");
const spinPopup = document.getElementById("spin_the_wheel");
const closePopup = document.getElementById("close-popup");

// Tampilkan pop-up saat tombol dibuka
openSpinBtn.addEventListener("click", () => {
    spinPopup.style.display = "flex";
});

// Sembunyikan pop-up
closePopup.addEventListener("click", () => {
    spinPopup.style.display = "none";
});

// Sembunyikan pop-up saat klik di luar area
window.addEventListener("click", (event) => {
    if (event.target === spinPopup) {
        spinPopup.style.display = "none";
    }
});

// Inisialisasi roda dan event
init();

events.addListener("spinEnd", (sector) => {
    console.log(`Woop! You won ${sector.label}`);
});
