// 浏览器功能检测脚本
console.log('=== 视频剪辑器 - 浏览器功能检测 ===');

// 1. FFmpeg.wasm 支持
console.log('1. WebAssembly 支持:', typeof WebAssembly === 'object' ? '✅ 可用' : '❌ 不支持');

// 2. Speech Recognition 支持
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
console.log('2. Web Speech API:', SpeechRecognition ? '✅ 可用' : '❌ 不支持');

// 3. File API 支持
console.log('3. FileReader API:', window.FileReader ? '✅ 可用' : '❌ 不支持');

// 4. 视频和音频支持
const video = document.createElement('video');
console.log('4. Video 元素支持:', video.canPlayType ? '✅ 可用' : '❌ 不支持');
console.log('   - MP4 支持:', video.canPlayType('video/mp4') || '不支持');
console.log('   - WebM 支持:', video.canPlayType('video/webm') || '不支持');

const audio = document.createElement('audio');
console.log('5. Audio 元素支持:', audio.canPlayType ? '✅ 可用' : '❌ 不支持');

// 6. LocalStorage 支持
console.log('6. LocalStorage:', window.localStorage ? '✅ 可用' : '❌ 不支持');

// 7. Blob API 支持
console.log('7. Blob API:', window.Blob ? '✅ 可用' : '❌ 不支持');

// 8. Worker 支持（用于多线程）
console.log('8. Web Worker:', window.Worker ? '✅ 可用' : '❌ 不支持');

// 9. navigator.hardwareConcurrency
console.log('9. CPU 核心数:', navigator.hardwareConcurrency || '未知');

// 10. Memory information
if (navigator.deviceMemory) {
    console.log('10. 设备内存:', navigator.deviceMemory + ' GB');
} else {
    console.log('10. 设备内存: 未知');
}

// 11. 浏览器信息
console.log('11. 浏览器:', navigator.userAgent);
console.log('12. HTTPS:', window.location.protocol === 'https:' ? '是' : '否（本地环境）');

console.log('\n=== 检测结果总结 ===');
console.log('基本功能:', navigator.onLine ? '✅ 在线' : '⚠️ 离线');
console.log('语音识别:', SpeechRecognition ? '✅ Chrome/Edge支持' : '⚠️ Firefox/Safari可能不支持');
console.log('FFmpeg.wasm:', typeof WebAssembly === 'object' ? '✅ 支持' : '❌ 不支持');
console.log('文件上传:', window.FileReader ? '✅ 支持' : '❌ 不支持');
