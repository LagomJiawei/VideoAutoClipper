// Test FFmpeg loading with detailed logging
console.log('FFmpeg test script loaded');

window.testFFmpegLoad = async function() {
  console.log('Starting FFmpeg load test...');

  try {
    const { FFmpeg } = await import('@ffmpeg/ffmpeg');
    const { toBlobURL } = await import('@ffmpeg/util');

    console.log('Modules imported successfully');

    const ffmpeg = new FFmpeg();
    console.log('FFmpeg instance created');

    // Test loading from CDN
    try {
      console.log('Trying to load from CDN...');
      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd/';

      console.log('Downloading ffmpeg-core.js...');
      const coreUrl = await toBlobURL(`${baseURL}ffmpeg-core.js`, 'text/javascript');
      console.log('ffmpeg-core.js blob URL created:', coreUrl);

      console.log('Downloading ffmpeg-core.wasm...');
      const wasmUrl = await toBlobURL(`${baseURL}ffmpeg-core.wasm`, 'application/wasm');
      console.log('ffmpeg-core.wasm blob URL created:', wasmUrl);

      console.log('Calling ffmpeg.load()...');
      await ffmpeg.load({
        coreURL: coreUrl,
        wasmURL: wasmUrl
      });

      console.log('FFmpeg loaded successfully from CDN!');
      return { success: true, source: 'CDN' };
    } catch (cdnError) {
      console.error('CDN load failed:', cdnError);

      // Try local fallback
      console.log('Trying to load from local files...');
      const localBaseURL = '/node_modules/@ffmpeg/core/dist/umd/';

      const coreUrl = await toBlobURL(`${localBaseURL}ffmpeg-core.js`, 'text/javascript');
      const wasmUrl = await toBlobURL(`${localBaseURL}ffmpeg-core.wasm`, 'application/wasm');

      await ffmpeg.load({
        coreURL: coreUrl,
        wasmURL: wasmUrl
      });

      console.log('FFmpeg loaded successfully from local files!');
      return { success: true, source: 'local' };
    }
  } catch (error) {
    console.error('FFmpeg load test failed:', error);
    return { success: false, error: error.message, stack: error.stack };
  }
};
