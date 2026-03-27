#!/bin/bash

# 基础功能测试脚本
echo "视频自动剪辑器 - 基础功能测试"
echo "================================"

# 测试1: 服务器运行状态
echo ""
echo "测试1: 检查服务器状态"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3003/)
if [ "$STATUS" = "200" ]; then
    echo "✓ 服务器运行正常 (HTTP $STATUS)"
else
    echo "✗ 服务器异常 (HTTP $STATUS)"
fi

# 测试2: FFmpeg初始化
echo ""
echo "测试2: FFmpeg初始化测试"
echo "注意: 需要手动点击网页上的'初始化FFmpeg引擎'按钮"
echo "然后在控制台检查是否有'FFmpeg loaded successfully'日志"

# 测试3: 视频上传功能
echo ""
echo "测试3: 视频上传功能"
echo "操作步骤:"
echo "1. 打开 http://localhost:3003"
echo "2. 拖拽上传测试视频文件"
echo "3. 检查是否有'视频上传成功'提示"

# 测试4: 平台选择
echo ""
echo "测试4: 平台选择功能"
echo "操作步骤:"
echo "1. 在右侧选择不同平台（抖音/小红书/微信视频号）"
echo "2. 检查技术规格提示是否更新"
echo "3. 验证选中状态高亮正常"

# 测试5: 质量选项
echo ""
echo "测试5: 剪辑设置"
echo "操作步骤:"
echo "1. 修改输出质量（快速/平衡/高质量）"
echo "2. 修改剪辑策略（智能/时间/语音）"
echo "3. 启用/禁用字幕开关"
echo "4. 启用/禁用水印开关"
echo "5. 检查状态保存是否正确"

echo ""
echo "基础功能测试指南已生成"
echo "请手动执行以上测试步骤"
