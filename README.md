# Web Audio 模块化合成器

基于 Web Audio API 的浏览器端模块化合成器，支持振荡器拖拽连线、实时波形/频谱显示、ADSR 包络、延迟效果。

## 功能

- 双振荡器（正弦/方波/锯齿波/三角波）+ 失谐/八度控制
- 低通滤波器（截止频率 + 共振）
- ADSR 包络（Attack/Decay/Sustain/Release）
- 延迟效果（时间/反馈/混合比例）
- 4 个音色预设：Pad/Bass/Lead/Pluck
- 实时波形 + 频谱可视化
- 虚拟键盘（2 个八度 C4-C6）

## 技术栈

- React + TypeScript + Vite
- Web Audio API（OscillatorNode, BiquadFilterNode, GainNode, DelayNode, AnalyserNode）
- Zustand（状态管理）
- Tailwind CSS

## 运行

```bash
cd frontend && npm install && npm run dev
```
