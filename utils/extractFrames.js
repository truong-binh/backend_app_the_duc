import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import ffprobeStatic from "ffprobe-static";
import fs from "fs";

// Set path để tránh lỗi ffprobe not found
ffmpeg.setFfmpegPath(ffmpegStatic);
ffmpeg.setFfprobePath(ffprobeStatic.path);

export const extractFrames = (videoPath, outputDir) => {
    return new Promise((resolve, reject) => {

        // Tạo folder nếu chưa có
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Xóa các ảnh cũ trong thư mục frames
        for (const file of fs.readdirSync(outputDir)) {
            fs.unlinkSync(`${outputDir}/${file}`);
        }

        ffmpeg(videoPath)
            .on("end", () => {
                const frames = fs.readdirSync(outputDir)
                    .filter(f => f.endsWith(".jpg"))
                    .map(f => `${outputDir}/${f}`);

                resolve(frames);
            })
            .on("error", (err) => {
                console.error("FFmpeg error:", err);
                reject(err);
            })
            .screenshots({
                folder: outputDir,
                count: 8,           // Trích 8 ảnh đại diện video
                filename: "frame-%02i.jpg",
                size: "512x?"
            });
    });
};
