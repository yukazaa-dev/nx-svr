module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const url = String(req.query.url || '').trim();
  if (!url) {
    return res.status(400).json({ status: false, message: 'Masukkan link TikTok terlebih dahulu.' });
  }

  if (!/tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com/i.test(url)) {
    return res.status(400).json({ status: false, message: 'Link tidak valid. Pastikan itu link TikTok.' });
  }

  try {
    const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`;
    const response = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36'
      }
    });

    const json = await response.json();
    if (json?.code !== 0 || !json?.data) {
      return res.status(404).json({ status: false, message: 'Video tidak ditemukan atau akun bersifat privat.' });
    }

    const d = json.data;
    const fixUrl = (u) => {
      if (!u) return '';
      return u.startsWith('http') ? u : `https://www.tikwm.com${u}`;
    };

    return res.status(200).json({
      status: true,
      data: {
        id: d.id || '',
        title: d.title || 'TikTok Video',
        duration: d.duration || 0,
        region: d.region || '-',
        cover: fixUrl(d.cover),
        play: fixUrl(d.play),
        hdplay: fixUrl(d.hdplay),
        music: fixUrl(d.music),
        musicTitle: d.music_info?.title || 'Original Sound',
        musicAuthor: d.music_info?.author || '-',
        images: Array.isArray(d.images) ? d.images.map(fixUrl) : [],
        author: {
          nickname: d.author?.nickname || 'Unknown',
          username: d.author?.unique_id || 'unknown',
          avatar: fixUrl(d.author?.avatar)
        },
        stats: {
          views: d.play_count || 0,
          likes: d.digg_count || 0,
          comments: d.comment_count || 0,
          shares: d.share_count || 0
        }
      }
    });
  } catch (err) {
    return res.status(500).json({ status: false, message: 'Gagal mengambil data TikTok: ' + (err.message || 'Server error') });
  }
};
