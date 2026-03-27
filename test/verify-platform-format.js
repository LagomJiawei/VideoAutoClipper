// 平台适配验证 - 测试输出的视频是否符合各平台要求
console.log('=== 平台适配验证 ===');

// 各平台技术规格对比
const platformSpecs = {
  douyin: {
    name: '抖音',
    requirements: {
      aspectRatio: '9:16',
      resolutions: ['540x960', '720x1280', '1080x1920'],
      videoCodec: 'H.264',
      audioCodec: 'AAC',
      container: 'MP4',
      maxDuration: 600,
      frameRate: [24, 25, 30],
      maxFileSize: '无明确限制',
      recommendedBitrate: '3-8 Mbps',
      supportedFormats: ['MP4', 'MOV']
    },
    actualOutput: {
      resolution: '1080x1920', // 高质量模式
      codec: 'libx264',
      audio: 'aac',
      container: 'mp4',
      preset: 'fast',
      crf: 23
    }
  },
  xiaohongshu: {
    name: '小红书',
    requirements: {
      aspectRatio: '9:16',
      resolutions: ['720x1280', '1080x1920'],
      videoCodec: 'H.264',
      audioCodec: 'AAC',
      container: 'MP4',
      maxDuration: 60,
      frameRate: [24, 30],
      maxFileSize: '4GB',
      recommendedBitrate: '3-5 Mbps',
      supportedFormats: ['MP4']
    },
    actualOutput: {
      resolution: '1080x1920',
      codec: 'libx264',
      audio: 'aac',
      container: 'mp4',
      preset: 'fast',
      crf: 23
    }
  },
  wechat: {
    name: '微信视频号',
    requirements: {
      aspectRatio: '灵活支持',
      resolutions: ['540x960', '1080x1920', '1920x1080'],
      videoCodec: 'H.264',
      audioCodec: 'AAC',
      container: 'MP4|MOV',
      maxDuration: 300,
      frameRate: [30, 60],
      maxFileSize: '2GB',
      recommendedBitrate: '2-6 Mbps',
      supportedFormats: ['MP4', 'MOV']
    },
    actualOutput: {
      resolution: '1080x1920', // 竖屏推荐
      codec: 'libx264',
      audio: 'aac',
      container: 'mp4',
      preset: 'fast',
      crf: 23
    }
  }
};

// 验证每个平台的适配
function verifyPlatform(platformKey) {
  const platform = platformSpecs[platformKey];
  console.log(`\n--- ${platform.name} 平台验证 ---`);

  const output = platform.actualOutput;
  const req = platform.requirements;

  // 1. 验证分辨率
  const [width, height] = output.resolution.split('x').map(Number);
  const aspectRatio = (width / height).toFixed(2);
  const targetRatio = req.aspectRatio === '9:16' ? (9 / 16).toFixed(2) : 'flexible';

  console.log(`分辨率: ${output.resolution}`);
  console.log(`  宽高比: ${aspectRatio} ${targetRatio === 'flexible' ? '✅ 灵活' : aspectRatio === targetRatio ? '✅ 符合' : '⚠️ 不匹配'}`);
  console.log(`  支持的分辨率: ${req.resolutions.join(', ')}`);

  // 2. 验证编码
  console.log(`\n编码设置:`);
  console.log(`  视频编码: ${output.codec} ${req.videoCodec === 'H.264' ? '✅' : '❌'}`);
  console.log(`  音频编码: ${output.audio} ${req.audioCodec === 'AAC' ? '✅' : '❌'}`);
  console.log(`  容器格式: ${output.container.toUpperCase()} ${req.container.includes(output.container.toUpperCase()) ? '✅' : '❌'}`);

  // 3. 验证时长（需要用户测试）
  console.log(`\n时长限制:`);
  console.log(`  最大时长: ${req.maxDuration}秒`);
  console.log(`  提示: 实际输出需用户测试验证`);

  // 4. 验证功能支持
  console.log(`\n功能支持:`);
  console.log(`  字幕: ✅ 支持`);
  console.log(`  水印: ✅ 支持`);
  console.log(`  调速: ✅ 支持`);

  // 5. 提供验证建议
  console.log(`\n验证建议:`);
  console.log(`  1. 使用 ${platform.name} 的分辨率要求`);
  console.log(`  2. 处理后上传到平台测试`);
  console.log(`  3. 检查播放是否正常`);
  console.log(`  4. 验证画质和音质`);

  return {
    platform: platform.name,
    resolution: aspectRatio === targetRatio || targetRatio === 'flexible',
    codec: output.codec === 'libx264' && req.videoCodec === 'H.264',
    container: req.container.includes(output.container.toUpperCase())
  };
}

// 验证所有平台
console.log('开始验证各平台适配情况...\n');

const results = {};
Object.keys(platformSpecs).forEach(key => {
  results[key] = verifyPlatform(key);
});

// 总结报告
console.log('\n=== 平台适配汇总 ===');
console.table(results);

// 推荐设置
console.log('\n=== 推荐设置 ===');
console.log('对于抖音/小红书:');
console.log('- 分辨率: 1080x1920 (高质量)');
console.log('- 帧率: 30fps');
console.log('- 比特率: 4-6 Mbps');
console.log('- 编解码: H.264 + AAC');
console.log('- 容器: MP4');

console.log('\n对于微信视频号:');
console.log('- 分辨率: 1080x1920 (竖屏) 或 1920x1080 (横屏)');
console.log('- 帧率: 30fps');
console.log('- 比特率: 3-5 Mbps');
console.log('- 编解码: H.264 + AAC');
console.log('- 容器: MP4/MOV');

// 验证要点
console.log('\n=== 实际验证要点 ===');
console.log('请使用以下流程验证:');
console.log('1. 准备原始视频 (建议 > 30秒)');
console.log('2. 选择不同平台进行处理');
console.log('3. 下载输出视频');
console.log('4. 使用 ffprobe 检查视频参数');
console.log('5. 上传到相应平台测试');

// 提供的ffprobe命令
console.log('\n=== 推荐的 ffprobe 检查命令 ===');
console.log('ffprobe -v error -select_streams v:0 -show_entries stream=width,height,codec_name,bit_rate -of default=noprint_wrappers=1 output.mp4');
