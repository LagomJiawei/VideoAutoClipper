# Video Auto Clipper - 智能视频剪辑器

一个基于Web的开源视频自动剪辑工具，专门适配抖音、小红书和微信视频号等主流社交平台。

## 功能特性

- 🎬 **多平台自动适配** - 支持抖音、小红书、微信视频号的技术规格
- ✂️ **智能剪辑** - 支持多种剪辑策略：自动剪辑、时间分割、语音分析
- 📝 **字幕生成** - 自动生成并添加字幕到视频
- 🎨 **特效与滤镜** - 支持水印添加、视频调速等功能
- 🚀 **性能优化** - 提供快速/平衡/高质量三种处理模式
- 📱 **响应式设计** - 支持桌面和移动设备
- ⚡ **实时预览** - 实时查看视频处理进度

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI组件库**: Ant Design + Tailwind CSS
- **视频处理**: FFmpeg.wasm
- **状态管理**: Zustand

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:3001` 运行。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
video-auto-clipper/
├── public/                     # 静态资源
├── src/
│   ├── components/             # React组件
│   │   ├── VideoUploader/      # 视频上传组件
│   │   ├── VideoPreview/       # 视频预览组件
│   │   ├── EditorPanel/        # 编辑面板
│   │   ├── ClipSettings/       # 剪辑设置
│   │   ├── PlatformSelector/   # 平台选择器
│   │   ├── ProgressBar/        # 进度条
│   │   └── OutputPreview/      # 输出预览
│   ├── hooks/                  # 自定义Hook
│   ├── store/                  # 状态管理
│   ├── services/               # 服务层
│   │   ├── ffmpeg.service.ts   # FFmpeg服务
│   │   └── video.service.ts    # 视频处理服务
│   ├── utils/                  # 工具函数
│   ├── types/                  # TypeScript类型定义
│   ├── App.tsx                 # 主应用
│   ├── main.tsx                # 应用入口
│   └── index.css               # 全局样式
├── index.html                  # HTML入口
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 核心功能

### 1. 多平台适配

支持三个主流社交平台的技术规格：

- **抖音**: 竖屏 9:16，分辨率最高1080p，时长≤10分钟
- **小红书**: 竖屏 9:16，分辨率最高1080p，时长≤60秒
- **微信视频号**: 支持多种比例，时长≤5分钟

### 2. 剪辑策略

- **智能剪辑**: 基于AI算法自动识别精彩片段
- **时间分割**: 按固定时长分割视频
- **语音分析**: 基于语音停顿和关键词进行剪辑

### 3. 视频处理

- 视频格式转换（WebM → MP4）
- 分辨率调整（540p/720p/1080p）
- 添加字幕和水印
- 视频调速

## 使用指南

### 基本使用流程

1. **上传视频**: 拖拽或点击上传需要处理的视频文件（最大500MB）
2. **选择平台**: 选择目标社交平台（抖音/小红书/微信视频号）
3. **设置参数**: 配置输出质量、剪辑策略、是否添加字幕/水印等
4. **开始处理**: 点击"开始处理"按钮
5. **下载结果**: 处理完成后预览并下载输出视频

### 优化建议

- 首次使用时点击"初始化FFmpeg引擎"确保FFmpeg正确加载
- 选择"平衡模式"可以在质量和速度之间取得良好平衡
- 对于长视频，建议使用"时间分割"策略

## 浏览器兼容性

- Chrome 64+
- Firefox 60+
- Safari 14+
- Edge 79+

注意：由于使用FFmpeg.wasm，需要浏览器支持WebAssembly。

## 已知限制

- 浏览器内存限制（约2GB）可能影响大文件处理
- FFmpeg.wasm比原生FFmpeg慢，处理大文件可能需要较长时间
- 语音识别功能使用简化实现，生产环境建议使用专业API

## 未来发展

- [ ] 批量处理功能
- [ ] 更多剪辑算法（基于画面分析）
- [ ] 音频处理增强（背景音乐、音效）
- [ ] 模板系统
- [ ] 更多社交媒体平台支持
- [ ] PWA离线支持

## 贡献

欢迎提交Issue和Pull Request！

## 许可证

MIT License

## 致谢

- [FFmpeg.wasm](https://ffmpegwasm.netlify.app/) - 视频处理核心
- [Ant Design](https://ant.design/) - UI组件库
- [React](https://react.dev/) - 前端框架
- [Vite](https://vitejs.dev/) - 构建工具
