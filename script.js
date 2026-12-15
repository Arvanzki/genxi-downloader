
async function downloadMedia() {
    const input = document.getElementById("url");
    const message = document.getElementById("message");
    const preview = document.getElementById("preview");

    const url = input.value.trim();

    preview.style.display = "none";

    if (!url) {
        message.textContent = "Masukkan link terlebih dahulu!";
        return;
    }

    message.textContent = "Sedang memeriksa link...";

    try {
        const response = await fetch("/api/inspect", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ url })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Link gagal diperiksa.");
        }

        document.getElementById("platformName").textContent =
            data.platform;

        document.getElementById("mediaInfo").textContent =
            data.message;

        preview.style.display = "block";

        message.textContent = "Platform berhasil dikenali!";

    } catch (error) {
        message.textContent =
            error.message || "Server belum terhubung.";
    }
}
