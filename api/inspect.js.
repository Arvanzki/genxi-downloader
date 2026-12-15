export default function handler(req, res) {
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
            message: "URL wajib diisi."
        });
    }

    let host;

    try {
        const parsed = new URL(url);

        if (!["https:", "http:"].includes(parsed.protocol)) {
            throw new Error();
        }

        host = parsed.hostname.toLowerCase();
    } catch {
        return res.status(400).json({
            success: false,
            message: "URL tidak valid."
        });
    }

    const platforms = [
        { name: "Instagram", domains: ["instagram.com"] },
        { name: "TikTok", domains: ["tiktok.com"] },
        { name: "Facebook", domains: ["facebook.com", "fb.watch"] },
        { name: "YouTube", domains: ["youtube.com", "youtu.be"] },
        { name: "Twitter / X", domains: ["x.com", "twitter.com"] }
    ];

    const platform = platforms.find(item =>
        item.domains.some(domain =>
            host === domain || host.endsWith("." + domain)
        )
    );

    if (!platform) {
        return res.status(400).json({
            success: false,
            message: "Platform belum didukung."
        });
    }

    return res.status(200).json({
        success: true,
        platform: platform.name,
        status: "recognized",
        message: "Platform berhasil dikenali. Integrasi API media belum dipasang."
    });
}

