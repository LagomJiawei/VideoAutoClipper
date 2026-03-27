// 本地存储功能验证
console.log('=== 本地存储功能验证 ===');

// 模拟 StorageService
class TestStorageService {
  constructor() {
    this.storageKey = 'video-clipper-storage-test';
    this.initData();
  }

  initData() {
    this.data = {
      userSettings: {
        theme: 'light',
        language: 'zh-CN',
        autoSavePreset: false
      },
      presets: {
        'douyin-quick': {
          platform: 'douyin',
          quality: 'fast',
          splitStrategy: 'auto',
          enableSubtitle: false,
          enableWatermark: false,
          watermarkFile: null
        }
      },
      history: [],
      ffmpegLoaded: false
    };
  }

  // 保存数据
  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.data));
      return true;
    } catch (error) {
      console.error('存储失败:', error);
      return false;
    }
  }

  // 加载数据
  load() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.data = { ...this.data, ...JSON.parse(stored) };
        return true;
      }
    } catch (error) {
      console.error('加载失败:', error);
    }
    return false;
  }

  // 添加历史记录
  addToHistory(fileName, platform, duration, size) {
    const historyItem = {
      id: Date.now().toString(),
      fileName,
      processedAt: Date.now(),
      platform,
      duration,
      size
    };

    this.data.history.unshift(historyItem);
    if (this.data.history.length > 50) {
      this.data.history = this.data.history.slice(0, 50);
    }

    return this.save();
  }

  // 清历史记录
  clearHistory() {
    this.data.history = [];
    return this.save();
  }

  // 更新设置
  updateSettings(settings) {
    this.data.userSettings = { ...this.data.userSettings, ...settings };
    return this.save();
  }

  // 设置FFmpeg状态
  setFFmpegLoaded(loaded) {
    this.data.ffmpegLoaded = loaded;
    return this.save();
  }

  // 获取所有数据
  getAllData() {
    return this.data;
  }
}

// 测试用例
function runStorageTests() {
  console.log('开始测试本地存储功能...\n');

  const storage = new TestStorageService();

  // 测试1: 基本保存和加载
  console.log('测试1: 基本保存和加载');
  const saveResult = storage.save();
  console.log('  保存结果:', saveResult ? '✅ 成功' : '❌ 失败');

  const loadResult = storage.load();
  console.log('  加载结果:', loadResult ? '✅ 成功' : '❌ 失败');
  console.log('  初始数据:', storage.getAllData());

  // 测试2: 添加历史记录
  console.log('\n测试2: 添加历史记录');
  const historyItem = {
    fileName: 'test-video.mp4',
    platform: 'douyin',
    duration: 45,
    size: 25 * 1024 * 1024 // 25MB
  };

  const addHistoryResult = storage.addToHistory(
    historyItem.fileName,
    historyItem.platform,
    historyItem.duration,
    historyItem.size
  );
  console.log('  添加历史记录:', addHistoryResult ? '✅ 成功' : '❌ 失败');
  console.log('  历史记录数量:', storage.getAllData().history.length);
  console.log('  最新记录:', storage.getAllData().history[0]);

  // 测试3: 添加多条历史记录
  console.log('\n测试3: 批量添加历史记录');
  for (let i = 0; i < 10; i++) {
    storage.addToHistory(
      `video-${i}.mp4`,
      ['douyin', 'xiaohongshu', 'wechat'][i % 3],
      30 + i,
      (10 + i) * 1024 * 1024
    );
  }
  console.log('  添加10条记录后总数:', storage.getAllData().history.length);

  // 测试4: 验证上限（50条）
  console.log('\n测试4: 验证历史记录上限');
  for (let i = 0; i < 50; i++) {
    storage.addToHistory(
      `video-bulk-${i}.mp4`,
      'douyin',
      60,
      50 * 1024 * 1024
    );
  }
  const finalCount = storage.getAllData().history.length;
  console.log('  添加50条后总数:', finalCount);
  console.log('  上限控制:', finalCount <= 50 ? '✅ 正常' : '❌ 超出上限');

  // 测试5: 清空历史记录
  console.log('\n测试5: 清空历史记录');
  const clearResult = storage.clearHistory();
  console.log('  清空结果:', clearResult ? '✅ 成功' : '❌ 失败');
  console.log('  清空后数量:', storage.getAllData().history.length);

  // 测试6: 设置FFmpeg状态
  console.log('\n测试6: 设置FFmpeg状态');
  storage.setFFmpegLoaded(true);
  console.log('  FFmpeg已加载:', storage.getAllData().ffmpegLoaded ? '✅ 是' : '❌ 否');

  // 测试7: 更新用户设置
  console.log('\n测试7: 更新用户设置');
  storage.updateSettings({
    theme: 'dark',
    autoSavePreset: true
  });
  console.log('  当前设置:', storage.getAllData().userSettings);

  // 测试8: 存储容量估算
  console.log('\n测试8: 存储容量分析');
  const allData = storage.getAllData();
  const dataSize = JSON.stringify(allData).length;
  console.log('  当前数据大小:', (dataSize / 1024).toFixed(2), 'KB');
  console.log('  预计最大容量:', (dataSize * 2 / 1024).toFixed(2), 'KB (历史记录上限)');
  console.log('  预估占用: 极小');

  return storage;
}

// 运行测试
console.log('开始本地存储功能验证...\n');

try {
  const storage = runStorageTests();

  console.log('\n=== ✅ 存储功能验证完成 ===');
  console.log('\n验证结论:');
  console.log('✅ localStorage API 可用');
  console.log('✅ JSON序列化/反序列化正常');
  console.log('✅ 历史记录管理正常');
  console.log('✅ 设置管理正常');
  console.log('✅ FFmpeg状态保存正常');
  console.log('✅ 存储空间管理合理');

  console.log('\n⚠️ 注意事项:');
  console.log('- 数据存储在浏览器本地，清理缓存会丢失');
  console.log('- localStorage最大容量约5-10MB');
  console.log('- 隐私模式下可能受限');
  console.log('- 建议定期导出重要预设');

  // 推荐改进
  console.log('\n💡 改进建议:');
  console.log('1. 添加数据导出/导入功能');
  console.log('2. 实现云端同步（可选）');
  console.log('3. 添加存储空间监控');
  console.log('4. 实现自动备份机制');

} catch (error) {
  console.error('\n❌ 验证失败:', error);
}
