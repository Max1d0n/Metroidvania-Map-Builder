const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");

let CW = 48, CH = 27;
const cam = {x: 0, y: 0, z: 1};
const cells = new Map();
const colors = {1: "royalblue", 2: "firebrick", 3: "seagreen"}
let current = 1;
const key = (x, y) => `${x},${y}`;

const toCell = (sx, sy) => [
    Math.floor((sx / cam.z + cam.x) / CW),
    Math.floor((sy / cam.z + cam.y) / CH)
];

function line(x1, y1, x2, y2, color, width)
{
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

function mouse(e)
{
    if (e.buttons === 1)
    {
        const [x, y] = toCell(e.clientX, e.clientY);
        if (e.shiftKey) cells.delete(key(x, y));
        else cells.set(key(x, y), current);
        draw();
    }
    else if (e.buttons === 4)
    {
        cam.x -= e.movementX / cam.z;
        cam.y -= e.movementY / cam.z;
        draw();
    }
}

canvas.addEventListener("mousedown", e => {
    if  (e.button === 1) e.preventDefault();
    mouse(e);
});

canvas.addEventListener("mousemove", mouse);

canvas.addEventListener("wheel", e => {
    const z = Math.min(4, Math.max(0.25, cam.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
    cam.x += e.clientX / cam.z - e.clientX / z;
    cam.y += e.clientY / cam.z - e.clientY / z;
    cam.z = z;
    draw();
});

addEventListener("keydown", e => {
    if (colors[e.key]) current = Number(e.key);
});

addEventListener("resize", draw);
draw();

function draw()
{
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w;
    canvas.height = h;
    ctx.setTransform(cam.z, 0, 0, cam.z, -cam.x * cam.z, -cam.y * cam.z);

    const [x0, y0] = toCell(0, 0);
    const [x1, y1] = toCell(w, h);

    for (let y = y0; y <= y1; y++)
    {
        for (let x = x0; x <= x1; x++)
        {
            const room = cells.get(key(x, y));
            if (room !== undefined)
            {
                ctx.fillStyle = colors[room];
                ctx.fillRect(x * CW, y * CH, CW, CH);
            }
    
            ctx.strokeStyle = "#333";
            ctx.lineWidth = 1 / cam.z;
            ctx.strokeRect(x * CW, y * CH, CW, CH);
        }
    }

    for (let y = y0; y <= y1; y++)
    {
        for( let x = x0; x <= x1; x++)
        {
            const room = cells.get(key(x, y));
            const px = x * CW, py = y * CH;

            if(room !== cells.get(key(x + 1, y)))
                line(px + CW, py, px + CW, py + CH, "white", 2);
            if(room !== cells.get(key(x, y + 1)))
                line(px, py + CH, px + CW, py + CH, "white", 2);
        }
    }
}