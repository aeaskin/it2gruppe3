let mic;
let fft;
let smoothVolume = 0;
let ghostState = 1;
let ghost1, ghost2, ghost3;
let bg1, bg2, bg3;
let bgX = 0;
let baseR = 250;
let baseG = 80;
let baseB = 60;

function preload() {
    ghost1 = loadImage("ghost1.png");
    ghost2 = loadImage("ghost2.png");
    ghost3 = loadImage("ghost3.png");
    bg1 = loadImage("bg1.png");
    bg2 = loadImage("bg2.png");
    bg3 = loadImage("bg3.png");
}

function setup() {
    let cnv = createCanvas(800, 400);
    cnv.parent('canvas-container');

    mic = new p5.AudioIn();
    fft = new p5.FFT(); // FEHLER BEHOBEN: FFT Instanz erstellt

    mic.getSources(function (deviceList) {
        let audioDevices = deviceList; // FEHLER BEHOBEN: 'let' hinzugefügt
        let indexToUse = 0;

        for (let i = 0; i < audioDevices.length; i++) {
            // FEHLER BEHOBEN: 'name' aus dem Gerätelabel auslesen und in Kleinbuchstaben umwandeln
            let deviceName = audioDevices[i].label.toLowerCase();

            // FEHLER BEHOBEN: Öffnende geschweifte Klammer { hinzugefügt
            if (deviceName.includes('synth') || deviceName.includes('usb') || deviceName.includes('audio') || deviceName.includes('interface') || deviceName.includes('line')) {
                indexToUse = i;
                break;
            }
        }

        if (audioDevices.length > 0) {
            mic.setSource(indexToUse);
        }
        mic.start();
        fft.setInput(mic);
    });

    imageMode(CENTER);
}

function draw() {
    bgX -= 1;
    if (bgX <= -width) {
        bgX = 0;
    }
    image(bg1, width / 2 + bgX, height / 2, width, height);
    image(bg2, width / 2 + bgX + width, height / 2, width, height);

    let micLevel = mic.getLevel();
    let smoothingInput = document.getElementById('smoothing');
    let smoothFactor = smoothingInput ? parseFloat(smoothingInput.value) : 0.1;
    smoothVolume = lerp(smoothVolume, micLevel, smoothFactor);

    fft.analyze();
    let bass = fft.getEnergy("bass");
    let mid = fft.getEnergy("mid");
    let treble = fft.getEnergy("treble");

    // --- Kreide-UI ---
    let y = height - 25;
    stroke(255, 230);
    strokeWeight(3);
    noFill();

    let jitter = () => random(-1.5, 1.5);

    let volWidth = map(smoothVolume, 0, 0.1, 0, width / 3 - 20);
    line(10 + jitter(), y + jitter(), 10 + volWidth + jitter(), y + jitter());

    let bassWidth = map(bass, 0, 255, 0, width / 3 - 20);
    line(width / 6 + jitter(), y + jitter(), width / 6 + bassWidth + jitter(), y + jitter());

    let midWidth = map(mid, 0, 255, 0, width / 3 - 20);
    line(width / 3 + jitter(), y + jitter(), width / 3 + midWidth + jitter(), y + jitter());

    let trebleWidth = map(treble, 0, 255, 0, width / 3 - 20);
    line(width / 2 + jitter(), y + jitter(), width / 2 + trebleWidth + jitter(), y + jitter());

    noStroke();
    fill(255, 230);
    textSize(12);

    text("Vol", 10, y - 9);
    text("Bass", width / 6, y - 9);
    text("Mid", width / 3, y - 9);
    text("Treble", width / 2, y - 9);

    // Stabilität und Empfindlichkeit
    if (smoothVolume > 0.02) {
        ghostState = 3;
    } else if (smoothVolume > 0.01) {
        ghostState = 2;
    } else {
        ghostState = 1;
    }

    let currentGhost;
    if (ghostState === 3) {
        currentGhost = ghost3;
    } else if (ghostState === 2) {
        currentGhost = ghost2;
    } else {
        currentGhost = ghost1;
    }

    let dark = map(bass, 0, 255, 0.4, 1.0);
    let bright = map(treble, 0, 255, 1.0, 2.0);
    let midFactor = map(mid, 0, 255, 0.9, 1.1);

    let factor = (dark * 0.4) + (bright * 0.4) + (midFactor * 0.2);

    let r = constrain(baseR * factor, 0, 255);
    let g = constrain(baseG * factor, 0, 255);
    let b = constrain(baseB * factor, 0, 255);

    tint(r, g, b);
    image(currentGhost, width / 2, height / 2, 600, 800);
    noTint();
}