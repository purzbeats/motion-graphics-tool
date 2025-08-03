import { AnimationEngine } from '../core/AnimationEngine';

export class VideoExporter {
  private engine: AnimationEngine;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(engine: AnimationEngine) {
    this.engine = engine;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1920;
    this.canvas.height = 1080;
    this.ctx = this.canvas.getContext('2d')!;
  }

  async export(format: 'webm' | 'mp4' = 'webm', quality: number = 0.8): Promise<void> {
    const fps = 60;
    const duration = this.engine.getDuration();
    const frameCount = Math.ceil(duration / 1000 * fps);
    const frameDelay = 1000 / fps;

    const chunks: Blob[] = [];
    
    const stream = this.canvas.captureStream(fps);
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: `video/${format}`,
      videoBitsPerSecond: 8000000 // 8 Mbps for 1080p
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    const recordingPromise = new Promise<void>((resolve) => {
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: `video/${format}` });
        this.downloadVideo(blob, `animation.${format}`);
        resolve();
      };
    });

    mediaRecorder.start();
    
    const originalTime = this.engine.getCurrentTime();
    const wasPlaying = this.engine['isPlaying'];
    
    if (wasPlaying) {
      this.engine.pause();
    }

    for (let frame = 0; frame < frameCount; frame++) {
      const time = frame * frameDelay;
      this.engine.seek(time);
      
      await this.renderFrame();
      
      await new Promise(resolve => setTimeout(resolve, 1));
      
      if (frame % 10 === 0) {
        this.updateExportProgress(frame / frameCount);
      }
    }

    mediaRecorder.stop();
    await recordingPromise;

    this.engine.seek(originalTime);
    if (wasPlaying) {
      this.engine.play();
    }
  }

  private async renderFrame() {
    const sourceCanvas = document.getElementById('main-canvas') as HTMLCanvasElement;
    this.ctx.clearRect(0, 0, 1920, 1080);
    this.ctx.drawImage(sourceCanvas, 0, 0, 1920, 1080);
  }

  private downloadVideo(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  private updateExportProgress(progress: number) {
    const event = new CustomEvent('export-progress', { detail: { progress } });
    window.dispatchEvent(event);
  }

  async exportFrames(format: 'png' | 'jpeg' = 'png', quality: number = 0.9): Promise<void> {
    const fps = 60;
    const duration = this.engine.getDuration();
    const frameCount = Math.ceil(duration / 1000 * fps);
    const frameDelay = 1000 / fps;

    const originalTime = this.engine.getCurrentTime();
    const wasPlaying = this.engine['isPlaying'];
    
    if (wasPlaying) {
      this.engine.pause();
    }

    const zip = await this.loadJSZip();
    const folder = zip.folder('frames');

    for (let frame = 0; frame < frameCount; frame++) {
      const time = frame * frameDelay;
      this.engine.seek(time);
      
      await this.renderFrame();
      
      const blob = await new Promise<Blob>((resolve) => {
        this.canvas.toBlob(
          (blob) => resolve(blob!),
          `image/${format}`,
          quality
        );
      });

      const filename = `frame_${frame.toString().padStart(5, '0')}.${format}`;
      folder!.file(filename, blob);
      
      if (frame % 10 === 0) {
        this.updateExportProgress(frame / frameCount);
      }
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    this.downloadVideo(zipBlob, 'animation_frames.zip');

    this.engine.seek(originalTime);
    if (wasPlaying) {
      this.engine.play();
    }
  }

  private async loadJSZip(): Promise<any> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      script.onload = () => resolve((window as any).JSZip);
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async exportGif(quality: number = 10, fps: number = 30): Promise<void> {
    const GIF = await this.loadGifJS();
    
    const gif = new GIF({
      workers: 4,
      quality: quality,
      width: 1920,
      height: 1080,
      workerScript: 'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js'
    });

    const duration = this.engine.getDuration();
    const frameCount = Math.ceil(duration / 1000 * fps);
    const frameDelay = 1000 / fps;

    const originalTime = this.engine.getCurrentTime();
    const wasPlaying = this.engine['isPlaying'];
    
    if (wasPlaying) {
      this.engine.pause();
    }

    for (let frame = 0; frame < frameCount; frame++) {
      const time = frame * frameDelay;
      this.engine.seek(time);
      
      await this.renderFrame();
      
      gif.addFrame(this.canvas, { delay: frameDelay });
      
      if (frame % 10 === 0) {
        this.updateExportProgress(frame / frameCount);
      }
    }

    gif.on('finished', (blob: Blob) => {
      this.downloadVideo(blob, 'animation.gif');
    });

    gif.render();

    this.engine.seek(originalTime);
    if (wasPlaying) {
      this.engine.play();
    }
  }

  private async loadGifJS(): Promise<any> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.js';
      script.onload = () => resolve((window as any).GIF);
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
}