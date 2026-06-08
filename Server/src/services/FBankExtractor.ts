/**
 * Kaldi 兼容 FBank 特征提取器
 * 对齐 3D-Speaker / torchaudio.compliance.kaldi.fbank 默认参数
 */
export class FBankExtractor {
  private readonly sampleRate: number;
  private readonly numMelBins: number;
  private readonly frameLengthMs: number;
  private readonly frameShiftMs: number;
  private readonly preemphasisCoeff: number;
  private readonly melFilters: Float32Array[];

  constructor(sampleRate = 16000, numMelBins = 80) {
    this.sampleRate = sampleRate;
    this.numMelBins = numMelBins;
    this.frameLengthMs = 25;
    this.frameShiftMs = 10;
    this.preemphasisCoeff = 0.97;
    this.melFilters = this.createMelFilterbank();
  }

  // 提取特征
  extract(samples: Float32Array, meanNormalize = true): Float32Array {
    // 预加重
    const preemphasized = this.preemphasis(samples);
    // 提取帧
    const frames = this.extractFrames(preemphasized);
    // 获取帧数
    const numFrames = frames.length;
    const features = new Float32Array(numFrames * this.numMelBins);

    for (let frameIndex = 0; frameIndex < numFrames; frameIndex += 1) {
      const spectrum = this.computePowerSpectrum(frames[frameIndex]);
      const melEnergies = this.applyMelFilterbank(spectrum);

      for (let melIndex = 0; melIndex < this.numMelBins; melIndex += 1) {
        const logEnergy = Math.log(Math.max(melEnergies[melIndex], 1e-10));
        features[frameIndex * this.numMelBins + melIndex] = logEnergy;
      }
    }

    if (meanNormalize) {
      this.subtractMean(features, numFrames);
    }

    return features;
  }

  // 提取特征矩阵
  extractAsMatrix(samples: Float32Array, meanNormalize = true): Float32Array[] {
    // 提取特征
    const flat = this.extract(samples, meanNormalize);
    // 获取帧数
    const numFrames = flat.length / this.numMelBins;
    const matrix: Float32Array[] = [];

    for (let frameIndex = 0; frameIndex < numFrames; frameIndex += 1) {
      matrix.push(
        flat.subarray(
          frameIndex * this.numMelBins,
          (frameIndex + 1) * this.numMelBins,
        ),
      );
    }

    return matrix;
  }

  // 获取 Mel 滤波器数量
  get numBins(): number {
    return this.numMelBins;
  }

  // 预加重
  private preemphasis(samples: Float32Array): Float32Array {
    const output = new Float32Array(samples.length);
    output[0] = samples[0];

    for (let index = 1; index < samples.length; index += 1) {
      output[index] = samples[index] - this.preemphasisCoeff * samples[index - 1];
    }

    return output;
  }

  // 提取帧
  private extractFrames(samples: Float32Array): Float32Array[] {
    const frameLength = Math.round((this.frameLengthMs / 1000) * this.sampleRate);
    const frameShift = Math.round((this.frameShiftMs / 1000) * this.sampleRate);
    const window = this.createPoveyWindow(frameLength);
    const frames: Float32Array[] = [];

    if (samples.length < frameLength) {
      return frames;
    }

    for (let start = 0; start + frameLength <= samples.length; start += frameShift) {
      const frame = new Float32Array(frameLength);
      let sum = 0;

      for (let index = 0; index < frameLength; index += 1) {
        const value = samples[start + index];
        sum += value;
      }

      const mean = sum / frameLength;

      for (let index = 0; index < frameLength; index += 1) {
        frame[index] = (samples[start + index] - mean) * window[index];
      }

      frames.push(frame);
    }

    return frames;
  }

  // 创建 Povey 窗口
  private createPoveyWindow(size: number): Float32Array {
    const window = new Float32Array(size);

    for (let index = 0; index < size; index += 1) {
      const ratio = index / (size - 1);
      window[index] = (0.5 - 0.5 * Math.cos(2 * Math.PI * ratio)) ** 0.85;
    }

    return window;
  }

  // 计算功率谱
  private computePowerSpectrum(frame: Float32Array): Float32Array {
    const fftSize = this.nextPowerOfTwo(frame.length);
    const real = new Float64Array(fftSize);
    const imag = new Float64Array(fftSize);

    for (let index = 0; index < frame.length; index += 1) {
      real[index] = frame[index];
    }

    this.fft(real, imag, fftSize);

    const spectrumSize = fftSize / 2 + 1;
    const spectrum = new Float32Array(spectrumSize);

    for (let index = 0; index < spectrumSize; index += 1) {
      spectrum[index] = real[index] * real[index] + imag[index] * imag[index];
    }

    return spectrum;
  }

  // 快速傅里叶变换
  private fft(real: Float64Array, imag: Float64Array, size: number): void {
    if (size <= 1) {
      return;
    }

    const half = size / 2;
    const evenReal = new Float64Array(half);
    const evenImag = new Float64Array(half);
    const oddReal = new Float64Array(half);
    const oddImag = new Float64Array(half);

    for (let index = 0; index < half; index += 1) {
      evenReal[index] = real[index * 2];
      evenImag[index] = imag[index * 2];
      oddReal[index] = real[index * 2 + 1];
      oddImag[index] = imag[index * 2 + 1];
    }

    this.fft(evenReal, evenImag, half);
    this.fft(oddReal, oddImag, half);

    for (let index = 0; index < half; index += 1) {
      const angle = (-2 * Math.PI * index) / size;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tempReal = cos * oddReal[index] - sin * oddImag[index];
      const tempImag = sin * oddReal[index] + cos * oddImag[index];

      real[index] = evenReal[index] + tempReal;
      imag[index] = evenImag[index] + tempImag;
      real[index + half] = evenReal[index] - tempReal;
      imag[index + half] = evenImag[index] - tempImag;
    }
  }

  // 创建 Mel 滤波器
  private createMelFilterbank(): Float32Array[] {
    const frameLength = Math.round((this.frameLengthMs / 1000) * this.sampleRate);
    const fftSize = this.nextPowerOfTwo(frameLength);
    const numFftBins = fftSize / 2 + 1;
    const lowFreq = 20;
    const highFreq = this.sampleRate / 2;
    const melLow = this.hzToMel(lowFreq);
    const melHigh = this.hzToMel(highFreq);
    const melPoints = new Float64Array(this.numMelBins + 2);

    for (let index = 0; index < melPoints.length; index += 1) {
      melPoints[index] = melLow + (index * (melHigh - melLow)) / (this.numMelBins + 1);
    }

    const hzPoints = melPoints.map((mel) => this.melToHz(mel));
    const binPoints = hzPoints.map((hz) => Math.floor(((fftSize + 1) * hz) / this.sampleRate));
    const filters: Float32Array[] = [];

    for (let melIndex = 0; melIndex < this.numMelBins; melIndex += 1) {
      const filter = new Float32Array(numFftBins);
      const left = binPoints[melIndex];
      const center = binPoints[melIndex + 1];
      const right = binPoints[melIndex + 2];

      for (let bin = left; bin < center; bin += 1) {
        if (bin >= 0 && bin < numFftBins && center !== left) {
          filter[bin] = (bin - left) / (center - left);
        }
      }

      for (let bin = center; bin < right; bin += 1) {
        if (bin >= 0 && bin < numFftBins && right !== center) {
          filter[bin] = (right - bin) / (right - center);
        }
      }

      filters.push(filter);
    }

    return filters;
  }

  // 应用 Mel 滤波器
  private applyMelFilterbank(spectrum: Float32Array): Float32Array {
    const energies = new Float32Array(this.numMelBins);

    for (let melIndex = 0; melIndex < this.numMelBins; melIndex += 1) {
      let energy = 0;

      for (let bin = 0; bin < spectrum.length; bin += 1) {
        energy += spectrum[bin] * this.melFilters[melIndex][bin];
      }

      energies[melIndex] = energy;
    }

    return energies;
  }

  // 减去均值
  private subtractMean(features: Float32Array, numFrames: number): void {
    for (let melIndex = 0; melIndex < this.numMelBins; melIndex += 1) {
      let sum = 0;

      for (let frameIndex = 0; frameIndex < numFrames; frameIndex += 1) {
        sum += features[frameIndex * this.numMelBins + melIndex];
      }

      const mean = sum / numFrames;

      for (let frameIndex = 0; frameIndex < numFrames; frameIndex += 1) {
        features[frameIndex * this.numMelBins + melIndex] -= mean;
      }
    }
  }

  // 赫兹转 Mel
  private hzToMel(hz: number): number {
    return 1127 * Math.log(1 + hz / 700);
  }

  // Mel 转赫兹
  private melToHz(mel: number): number {
    return 700 * (Math.exp(mel / 1127) - 1);
  }

  // 下一个 2 的幂
  private nextPowerOfTwo(value: number): number {
    return 2 ** Math.ceil(Math.log2(value));
  }
}
