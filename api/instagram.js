
export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method tidak diizinkan."
        });
    }

    const { url } = req.body || {};

    if (!url || typeof url !== "string") {
        return res.status(400).json({
            success: false,
            message: "URL Instagram wajib diisi."
        });
    }

    let parsed;

    try {
        parsed = new URL(url);

        if (
            !["https:", "http:"].includes(parsed.protocol) ||
            !["instagram.com", "www.instagram.com"].includes(parsed.hostname)
        ) {
            throw new Error("URL bukan Instagram.");
        }
    } catch {
        return res.status(400).json({
            success: false,
            message: "URL Instagram tidak valid."
        });
    }

    const apiKey = process.env.IGRAMAPI_KEY;

    if (!apiKey) {
        return res.status(500).json({
            success: false,
            message: "API Key belum terpasang."
        });
    }

    try {
        const endpoint =
            "https://api.igramapi.com/v1/media?url=" +
            encodeURIComponent(parsed.toString());

        const response = await fetch(endpoint, {
            headers: {
                Authorization: `Bearer ${apiKey}`,
                Accept: "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                success: false,
                message: data.message || data.error?.message ||
                    "Gagal mengambil media Instagram.",
                details: data.error || null
            });
        }

        return res.status(200).json({
            success: true,
            platform: "Instagram",
            media: data
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan saat menghubungi IGramAPI."
        });
    }
}
