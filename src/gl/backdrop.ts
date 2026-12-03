import {
  WebGLRenderer, Scene, OrthographicCamera, PlaneGeometry, Mesh, ShaderMaterial, Vector2, Color,
} from 'three';
import vert from './quad.vert?raw';
import frag from './ink.frag?raw';

/** Default cover colours, matching edit mode's "Auto" swatches. */
const AUTO = ['#e3261c', '#7b3fe4', '#14a38b', '#f08c1c', '#2fae5e', '#3b6fe0', '#e0357b', '#d4a514'];

/**
 * One fixed WebGL canvas behind the page. It only renders while the Works or
 * Contact section is on screen; those sections are transparent so it shows through.
 */
export class Backdrop {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mat: ShaderMaterial;
  private tint = new Color(AUTO[0]);
  private tintTarget = new Color(AUTO[0]);
  private mouse = new Vector2(innerWidth / 2, innerHeight / 2);
  private mouseTarget = new Vector2(innerWidth / 2, innerHeight / 2);
  private visible = new Map<Element, number>();
  private close: HTMLElement | null = null;
  private vel = 0;
  private running = false;
  private last = performance.now();
  private time = Math.random() * 100;

  static create(canvas: HTMLCanvasElement): Backdrop | null {
    try {
      const b = new Backdrop(canvas);
      document.documentElement.classList.add('gl-on');
      return b;
    } catch (err) {
      console.warn('WebGL backdrop unavailable, using flat colours', err);
      return null;
    }
  }

  private constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.mat = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 }, uRes: { value: new Vector2() }, uMouse: { value: this.mouse },
        uSplit: { value: -1 }, uTint: { value: this.tint }, uVel: { value: 0 }, uFade: { value: 0 },
      },
    });
    this.scene.add(new Mesh(new PlaneGeometry(2, 2), this.mat));
    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('pointermove', (e) => this.mouseTarget.set(e.clientX, innerHeight - e.clientY), { passive: true });
    this.watch();
  }

  /** Soft-fades the smoke to a project's colour (or its Auto colour). */
  setTint(index: number, hex: string | null): void {
    this.tintTarget.set(hex && /^#?[0-9a-f]{6}$/i.test(hex) ? hex : AUTO[index % AUTO.length]);
  }

  /** Scroll speed nudges the turbulence. */
  setVelocity(v: number): void {
    this.vel = Math.min(1, Math.abs(v) / 40);
  }

  private resize(): void {
    // The field is soft, so it renders under native resolution and upscales cleanly.
    const scale = Math.min(devicePixelRatio || 1, 2) * 0.55;
    this.renderer.setPixelRatio(scale);
    this.renderer.setSize(innerWidth, innerHeight, false);
    const s = new Vector2();
    this.renderer.getDrawingBufferSize(s);
    (this.mat.uniforms.uRes.value as Vector2).copy(s);
    this.mouseScale = scale;
  }
  private mouseScale = 1;

  private watch(): void {
    const works = document.getElementById('works');
    const close = document.getElementById('close');
    this.close = close;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) this.visible.set(e.target, e.isIntersecting ? e.intersectionRatio : 0);
      const w = works ? this.visible.get(works) ?? 0 : 0;
      const c = close ? this.visible.get(close) ?? 0 : 0;
      if ((w || c) && !this.running) this.start();
    }, { threshold: [0, 0.01, 0.25, 0.5, 0.75, 1] });
    works && io.observe(works);
    close && io.observe(close);
  }

  private start(): void {
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      const anyVisible = [...this.visible.values()].some((v) => v > 0);
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.time += dt;
      const u = this.mat.uniforms;
      u.uTime.value = this.time;
      // Contact (marble) starts at its section's top edge; everything above it is Works (smoke)
      const ct = this.close ? this.close.getBoundingClientRect().top : innerHeight;
      u.uSplit.value = (innerHeight - ct) * this.mouseScale;
      u.uVel.value += (this.vel - u.uVel.value) * Math.min(1, dt * 2);
      u.uFade.value = 1;
      this.tint.lerp(this.tintTarget, Math.min(1, dt * 2.2));
      this.mouse.lerp(this.mouseTarget.clone().multiplyScalar(this.mouseScale), Math.min(1, dt * 3));
      this.renderer.render(this.scene, this.camera);
      if (!anyVisible) { this.running = false; return; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
