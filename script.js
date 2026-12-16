
async function downloadMedia() {
    const input = document.getElementById("url");
    const message = document.getElementById("message");
    const preview = document.getElementById("preview");

    const url = input.value.trim();

    preview.style.display = "none";
    message.textContent = "";

    if (!url) {
        message.textContent = "Masukkan link terlebih dahulu!";
        return;
    }

    message.textContent = "Sedang memproses link...";

    try {
        let hostname;

        try {
            hostname = new URL(url).hostname
                .replace(/^www\./, "");
        } catch {
            throw new Error("Link tidak valid.");
        }

        let response;
        let data;

        // INSTAGRAM
        if (
            hostname === "instagram.com" ||
            hostname.endsWith(".instagram.com")
        ) {
            message.textContent =
                "Sedang mengambil media Instagram...";

            response = await fetch("/api/instagram", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url })
            });

            data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Gagal mengambil media Instagram."
                );
            }

            const media = data.media;

            document.getElementById("platformName").textContent =
                "Instagram";

            document.getElementById("mediaInfo").textContent =
                media.caption || "Media Instagram berhasil ditemukan.";

            // Buat area hasil
            let resultArea = document.getElementById("downloadResult");

            if (!resultArea) {
                resultArea = document.createElement("div");
                resultArea.id = "downloadResult";
                preview.appendChild(resultArea);
            }

            resultArea.innerHTML = "";

            // Thumbnail
            if (media.thumbnail) {
                const image = document.createElement("img");
                image.src = media.thumbnail;
                image.alt = "Preview Instagram";
                image.style.width = "100%";
                image.style.maxWidth = "350px";
                image.style.borderRadius = "12px";
                image.style.display = "block";
                image.style.margin = "15px auto";

                resultArea.appendChild(image);
            }

            // Pilih kualitas video terbaik
            const formats = Array.isArray(media.formats)
                ? media.formats
                : [];

            const videoFormats = formats
                .filter(item => item.url)
                .sort((a, b) => {
                    const qualityA = parseInt(a.quality) || 0;
                    const qualityB = parseInt(b.quality) || 0;
                    return qualityB - qualityA;
                });

            const videoUrl =
                videoFormats[0]?.url ||
                media.video_url ||
                media.slides?.find(item => item.type === "video")?.url;

            // Tombol download video
            if (videoUrl) {
                const button = document.createElement("a");
                button.href = videoUrl;
                button.target = "_blank";
                button.rel = "noopener noreferrer";
                button.textContent = "⬇ Download Video";
                button.style.display = "block";
                button.style.padding = "14px";
                button.style.margin = "12px 0";
                button.style.background = "#e1306c";
                button.style.color = "white";
                button.style.textAlign = "center";
                button.style.textDecoration = "none";
                button.style.borderRadius = "10px";
                button.style.fontWeight = "bold";

                resultArea.appendChild(button);

                // Pilihan kualitas lain
                videoFormats.forEach(format => {
                    const qualityButton = document.createElement("a");

                    qualityButton.href = format.url;
                    qualityButton.target = "_blank";
                    qualityButton.rel = "noopener noreferrer";
                    qualityButton.textContent =
                        "Download " + (format.quality || "Video");

                    qualityButton.style.display = "block";
                    qualityButton.style.padding = "10px";
                    qualityButton.style.margin = "8px 0";
                    qualityButton.style.background = "#333";
                    qualityButton.style.color = "white";
                    qualityButton.style.textAlign = "center";
                    qualityButton.style.textDecoration = "none";
                    qualityButton.style.borderRadius = "8px";

                    resultArea.appendChild(qualityButton);
                });
            }

            // Foto atau slide carousel
            const photos = (media.slides || [])
                .filter(item => item.type === "image" && item.url);

            photos.forEach((photo, index) => {
                const link = document.createElement("a");
                link.href = photo.url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "⬇ Download Foto " + (index + 1);
                link.style.display = "block";
                link.style.padding = "12px";
                link.style.margin = "8px 0";
                link.style.background = "#333";
                link.style.color = "white";
                link.style.textAlign = "center";
                link.style.textDecoration = "none";
                link.style.borderRadius = "8px";

                resultArea.appendChild(link);
            });

            if (!videoUrl && photos.length === 0) {
                resultArea.textContent =
                    "Media ditemukan, tetapi link download tidak tersedia.";
            }

            preview.style.display = "block";
            message.textContent =
                "Media Instagram berhasil ditemukan!";

        } else {
            // PLATFORM LAIN
            response = await fetch("/api/inspect", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ url })
            });

            data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Link gagal diperiksa."
                );
            }

            document.getElementById("platformName").textContent =
                data.platform;

            document.getElementById("mediaInfo").textContent =
                data.message;

            preview.style.display = "block";
            message.textContent = "Platform berhasil dikenali!";
        }

    } catch (error) {
        message.textContent =
            error.message || "Server belum terhubung.";
    }
}
