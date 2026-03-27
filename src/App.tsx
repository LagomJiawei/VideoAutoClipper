import { Layout, theme } from 'antd'
import { ToTopOutlined, VideoCameraOutlined } from '@ant-design/icons'
import VideoUploader from './components/VideoUploader'
import VideoPreview from './components/VideoPreview'
import EditorPanel from './components/EditorPanel'
import PlatformSelector from './components/PlatformSelector'
import ProgressBar from './components/ProgressBar'
import OutputPreview from './components/OutputPreview'

const { Header, Content } = Layout

function App() {
  const {
    token: { colorBgContainer },
  } = theme.useToken()

  const handleVideoUpload = (file: File) => {
    console.log('Video uploaded:', file.name)
  }

  const handleProcess = () => {
    console.log('Start processing video')
  }

  const handleDownload = () => {
    console.log('Download video')
  }

  return (
    <Layout className="min-h-screen">
      <Header className="flex items-center px-6 bg-white border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <VideoCameraOutlined className="text-2xl text-primary-600" />
          <h1 className="text-xl font-semibold text-gray-800 m-0">智能视频剪辑器</h1>
        </div>
      </Header>

      <Content className="p-6 bg-gray-50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：上传和预览 */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">上传视频</h2>
              <VideoUploader onUpload={handleVideoUpload} />
            </div>

            <div className="card">
              <h2 className="text-lg font-semibold mb-4">视频预览</h2>
              <VideoPreview />
            </div>

            <div className="card">
              <EditorPanel />
            </div>
          </div>

          {/* 右侧：设置和控制 */}
          <div className="space-y-6">
            <PlatformSelector />

            <ProgressBar />

            <OutputPreview />

            <div className="card">
              <div className="flex space-x-3">
                <button
                  onClick={handleProcess}
                  className="btn-primary flex-1"
                >
                  开始处理
                </button>
                <button
                  onClick={handleDownload}
                  className="btn-secondary flex-1"
                >
                  下载视频
                </button>
              </div>
            </div>
          </div>
        </div>
      </Content>
    </Layout>
  )
}

export default App
