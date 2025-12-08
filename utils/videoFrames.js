import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";

ffmpeg.setFfmpegPath(ffmpegPath.path);

export function extractFrames(videoPath, outputDir) {
  return new Promise((resolve, reject) => {
    // Tạo thư mục nếu chưa có
    fs.mkdirSync(outputDir, { recursive: true });

    ffmpeg(videoPath)
      .output(path.join(outputDir, "frame-%03d.jpg"))
      .outputOptions(["-vf fps=1"]) // 1 frame mỗi giây
      .on("end", () => {
        const frames = fs
          .readdirSync(outputDir)
          .filter((f) => f.endsWith(".jpg"))
          .map((f) => path.join(outputDir, f));
        resolve(frames);
      })
      .on("error", (err) => {
        console.error("FFmpeg error:", err);
        reject(err);
      })
      .run();
  });
}
