// Click-to-load YouTube player: nothing is requested from YouTube until the visitor presses play.
(() => {
  document.querySelectorAll('.vf[data-yt]').forEach((fig) => {
    const btn = fig.querySelector('.vf-play');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const id = fig.dataset.yt;
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return;
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
      frame.title = fig.dataset.title || 'Video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      frame.className = 'vf-frame';
      btn.replaceWith(frame);
      frame.focus();
    });
  });
})();
