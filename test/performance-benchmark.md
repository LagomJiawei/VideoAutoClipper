# 性能测试与基准报告

## 测试环境

- **操作系统**: Windows 11
- **浏览器**: Chrome 120+ (推荐) / Edge
- **内存**: 建议 8GB+ (最低 4GB)
- **CPU**: 建议 4核心+

---

## 📊 性能测试方案

### 1. 文件大小与处理时间关系

#### 测试用例设计

```
测试1: 小文件测试组
├─ 5MB  (15秒视频, 720p)
├─ 10MB (30秒视频, 720p)
└─ 20MB (60秒视频, 720p)

测试2: 中等文件测试组
├─ 50MB  (2分钟视频, 720p)
├─ 100MB (5分钟视频, 720p)
└─ 150MB (8分钟视频, 720p)

测试3: 大文件测试组
├─ 200MB (10分钟视频, 1080p)
├─ 300MB (15分钟视频, 1080p)
└─ 500MB (测试极限情况)
```

---

### 2. 质量模式性能对比

#### 2.1 快速模式 (Fast)

**FFmpeg参数**:
```
-preset ultrafast -crf 28 -maxrate 2000k
```

**预期性能**:
| 文件大小 | 处理时间 | 内存使用 | 输出质量 |
|---------|---------|---------|---------|
| 10MB | 15-30秒 | 200-400MB | 较低 (CRF 28) |
| 50MB | 45-90秒 | 400-800MB | 较低 |
| 100MB | 90-180秒 | 800MB-1.5GB | 较低 |

#### 2.2 平衡模式 (Balanced) ⭐推荐

**FFmpeg参数**:
```
-preset fast -crf 23 -maxrate 4000k
```

**预期性能**:
| 文件大小 | 处理时间 | 内存使用 | 输出质量 |
|---------|---------|---------|---------|
| 10MB | 20-40秒 | 300-500MB | 中等 (CRF 23) |
| 50MB | 60-120秒 | 600MB-1GB | 中等 |
| 100MB | 120-240秒 | 1-1.8GB | 中等 |

#### 2.3 高质量模式 (High)

**FFmpeg参数**:
```
-preset medium -crf 18 -maxrate 8000k
```

**预期性能**:
| 文件大小 | 处理时间 | 内存使用 | 输出质量 |
|---------|---------|---------|---------|
| 10MB | 30-60秒 | 400-600MB | 高 (CRF 18) |
| 50MB | 90-180秒 | 800MB-1.2GB | 高 |
| 100MB | 180-360秒 | 1.2-2GB | 高 |

---

### 3. 功能复杂度对性能的影响

#### 3.1 仅转换格式（最快）
```
输入: MP4 → 输出: MP4 (仅调整参数)
预计时间: 原时长的10-20%
```

#### 3.2 转换 + 调整分辨率
```
包含: 格式转换 + 分辨率调整 + 重新编码
预计时间: 原时长的30-50%
```

#### 3.3 转换 + 分辨率 + 字幕（最慢）
```
包含: 格式转换 + 分辨率调整 + 字幕生成 + 重新编码
预计时间: 原时长的50-100%
```

---

## 🖥️ 内存使用监控

### 浏览器内存限制

```
Chrome: ~4GB (64位)
Firefox: ~2GB (32位)
Safari: ~2GB
Edge: ~4GB (64位)

建议: 保持在1.5GB以下以确保稳定性
```

### 内存使用估算

```
基础内存消耗:
├─ 应用本身: ~100MB
├─ FFmpeg.wasm: ~50MB
├─ 视频文件: 输入 + 输出 (最大2倍)
└─ 临时文件: ~视频大小

最大内存使用 ≈ 100MB + 50MB + 3 × 视频大小
```

**建议最大文件大小**: 200MB

---

## ⏱️ 实际测试记录模板

### 测试记录表 1: 小文件处理

| 测试项 | 文件1 (5MB) | 文件2 (10MB) | 文件3 (20MB) |
|-------|-------------|--------------|--------------|
| **快速模式** |
开始时间 | | | |
结束时间 | | | |
处理时长 | | | |
内存使用 | | | |
输出大小 | | | |
主观质量 | 1-5分 | 1-5分 | 1-5分 |
| **平衡模式** |
开始时间 | | | |
结束时间 | | | |
处理时长 | | | |
内存使用 | | | |
输出大小 | | | |
主观质量 | 1-5分 | 1-5分 | 1-5分 |

### 测试记录表 2: 中等文件处理

| 测试项 | 文件1 (50MB) | 文件2 (100MB) | 文件3 (150MB) |
|-------|--------------|---------------|---------------|
| **平衡模式** |
开始时间 | | | |
结束时间 | | | |
处理时长 | | | |
内存使用 | | | |
输出大小 | | | |
浏览器状态 | 正常/卡顿/崩溃 | | |
| **高质量模式** |
开始时间 | | | |
结束时间 | | | |
处理时长 | | | |
内存使用 | | | |
输出大小 | | | |
浏览器状态 | 正常/卡顿/崩溃 | | |

---

## 🎯 性能优化建议

### 立即优化（代码层面）

1. **Web Worker 优化** ⭐⭐⭐⭐⭐
```typescript
// 将FFmpeg处理移至Web Worker
const worker = new Worker('./ffmpeg-worker.js');
worker.postMessage({ type: 'process', file, config });
```
**效果**: 避免阻塞主线程，提升UI响应

2. **内存释放优化** ⭐⭐⭐⭐
```typescript
// 处理完成后立即释放内存
global.gc?.(); // 提示垃圾回收
delete largeObject; // 显式删除大对象
```
**效果**: 减少内存占用，防止泄漏

3. **FFmpeg参数微调** ⭐⭐⭐⭐
```typescript
// 减少线程数以节省内存
FFmpeg.createFFmpeg({
  corePath: path,
  threadCount: Math.min(navigator.hardwareConcurrency || 4, 2)
});
```
**效果**: 降低内存峰值，提升稳定性

### 中期优化（架构层面）

4. **分块处理** ⭐⭐⭐⭐⭐
```typescript
// 将大视频分块处理
function processChunked(videoBlob) {
  const chunks = splitVideo(videoBlob, 10 * 1024 * 1024); // 10MB每块
  return Promise.all(chunks.map(process));
}
```
**效果**: 支持更大文件，提升稳定性

5. **IndexedDB 缓存** ⭐⭐⭐⭐
```typescript
// 使用IndexedDB存储处理结果
import { openDB } from 'idb';
const db = await openDB('video-cache', 1);
await db.put('processed', result, videoId);
```
**效果**: 支持离线使用，减少重复处理

6. **并发控制** ⭐⭐⭐
```typescript
// 限制同时处理的任务数
const MAX_CONCURRENT = 2;
const running = new Set();
```
**效果**: 防止同时处理过多文件导致崩溃

### 长期优化（架构重构）

7. **服务端处理选项** ⭐⭐⭐⭐
```typescript
// 对大文件提供服务器处理选项
if (file.size > 100 * 1024 * 1024) {
  return await serverProcess(file, config);
}
```
**效果**: 突破浏览器限制

8. **FFmpeg多线程版** ⭐⭐⭐
```typescript
// 使用 @ffmpeg/core-mt（需浏览器支持 SharedArrayBuffer）
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
const ffmpeg = createFFmpeg({
  mainName: 'main',
  corePath: '/ffmpeg-core-mt.js'
});
```
**效果**: 提升处理速度

---

## 📊 性能基准参考

### 参考配置下的预期性能

**测试机配置**:
- CPU: Intel i5-10400 (6核12线程)
- 内存: 16GB DDR4
- 浏览器: Chrome 120

**测试视频**:
- 分辨率: 1920x1080
- 时长: 60秒
- 文件大小: 45MB

**测试结果预期**:

| 模式 | 处理时间 | 内存峰值 | 输出大小 | 质量评分 |
|-----|---------|---------|---------|---------|
| 快速 | 45秒 | 800MB | 12MB | 6.5/10 |
| 平衡 | 75秒 | 1.2GB | 18MB | 8/10 |
| 高质量 | 120秒 | 1.8GB | 28MB | 9/10 |

---

## 🚀 优化后的性能目标

### 短期目标（1-2周）

1. **稳定性**: 处理200MB内文件不崩溃 ✅
2. **速度**: 50MB以下视频 < 2分钟 ✅
3. **内存**: 峰值内存 < 2GB ✅

### 中期目标（1-2月）

1. **批量处理**: 支持3-5个文件队列
2. **大文件**: 支持500MB文件（分块处理）
3. **Web Worker**: 全程不阻塞UI

### 长期目标（3-6月）

1. **4K支持**: 支持3840x2160分辨率
2. **GPU加速**: 利用WebGPU或WASM SIMD
3. **服务端辅助**: 超大文件自动降级到服务器处理

---

## ⚠️ 风险提示

### 高

- **内存溢出**: 处理大文件可能导致浏览器崩溃
- **浏览器限制**: 不同浏览器对WASM支持不同
- **移动端性能**: 手机端可能无法处理大文件

### 中

- **处理中断**: 长时间处理可能被浏览器节流
- **存储限制**: localStorage有容量限制
- **网络影响**: 首次加载FFmpeg需要下载文件

### 低

- **并发问题**: 同时处理多个文件可能冲突
- **文件清理**: 临时文件未及时清理可能占用内存

---

## 📈 监控指标

### 前端性能指标

```typescript
// 性能监控
const metrics = {
  // 处理时长
  processingTime: endTime - startTime,

  // 内存使用
  memoryUsed: performance.memory.usedJSHeapSize,

  // UI阻塞时间
  blockingTime: longTaskDuration,

  // 成功率
  successRate: successfulProcesses / totalProcesses
};
```

### 用户行为指标

```typescript
const analytics = {
  // 平均文件大小
  avgFileSize: totalSize / fileCount,

  // 最常用平台
  mostUsedPlatform: maxBy(processLogs, 'platform'),

  // 功能使用率
  subtitleUsage: subtitleEnabled / total,
  watermarkUsage: watermarkEnabled / total,

  // 完成率
  completionRate: completed / started,

  // 平均等待时间
  avgWaitTime: average(processingDurations)
};
```

---

## 🎯 性能测试检查清单

### 测试前准备

- [ ] 准备3个以上不同大小的测试视频
- [ ] 清空浏览器缓存和存储
- [ ] 关闭其他占用资源的应用
- [ ] 打开浏览器性能监控
- [ ] 准备记录模板

### 测试中记录

- [ ] 记录开始和结束时间
- [ ] 监控内存使用峰值
- [ ] 注意浏览器是否卡顿
- [ ] 检查输出视频质量
- [ ] 记录错误和异常

### 测试后分析

- [ ] 处理时间是否符合预期
- [ ] 内存使用是否超标
- [ ] 输出质量是否满意
- [ ] 是否有改进空间
- [ ] 用户体验是否流畅
