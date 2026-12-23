const RADIUS = 48;
const DEAD_ZONE = 8;

// Wirtualny joystick. Reaguje tylko na dotyk, więc na komputerze nigdy się nie pokaże.
export class Joystick {
  // Kierunek ruchu, długość od 0 do 1.
  direction = { x: 0, y: 0 };
  pointerId = null;

  constructor(signal) {
    this.base = document.getElementById('joystick');
    this.knob = document.getElementById('joystick-knob');

    document.getElementById('game').addEventListener('pointerdown', (event) => this.start(event), { signal });
    window.addEventListener('pointermove', (event) => this.move(event), { signal });
    window.addEventListener('pointerup', (event) => this.end(event), { signal });
    window.addEventListener('pointercancel', (event) => this.end(event), { signal });
  }

  start(event) {
    if (event.pointerType !== 'touch' || this.pointerId !== null) return;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.base.style.left = `${event.clientX}px`;
    this.base.style.top = `${event.clientY}px`;
    this.base.hidden = false;
  }

  move(event) {
    if (event.pointerId !== this.pointerId) return;
    const x = event.clientX - this.startX;
    const y = event.clientY - this.startY;
    const distance = Math.hypot(x, y);
    const scale = distance > RADIUS ? RADIUS / distance : 1;

    this.knob.style.transform = `translate(${x * scale}px, ${y * scale}px)`;
    this.direction =
      distance < DEAD_ZONE ? { x: 0, y: 0 } : { x: (x * scale) / RADIUS, y: (y * scale) / RADIUS };
  }

  end(event) {
    if (event.pointerId === this.pointerId) this.reset();
  }

  reset() {
    this.pointerId = null;
    this.direction = { x: 0, y: 0 };
    this.knob.style.transform = '';
    this.base.hidden = true;
  }
}
