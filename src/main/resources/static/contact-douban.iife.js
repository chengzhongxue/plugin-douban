(function () {
    function getDoubanDetail(src, e) {
        // 同步守卫：每个 <douban> 元素最多渲染一次（标记在 fetch 之前置位）
        if (e.getAttribute('data-douban-loaded') === 'true') {
            return;
        }
        e.setAttribute('data-douban-loaded', 'true');
        var url = '/apis/api.douban.moony.la/v1alpha1/doubanmovies/-/getDoubanDetail?url=' + src;
        fetch(url)
                .then(response => response.json())
                .then(data => {
                    renderer(data, e);
                })
                .catch(err => { console.error(err); e.removeAttribute('data-douban-loaded'); })
    }

    function renderer(data, e) {
        let img = data.poster || '';
        let date = data.favesCreateTime ? new Date(data.favesCreateTime) : null;
        let dateString = date ? date.toLocaleString() : '';
        const r = document.createElement("div");
        r.classList.add('doulist-item')
        r.innerHTML = `<div class="doulist-subject">
            <div class="doulist-post"><img decoding="async" referrerpolicy="no-referrer" class="fade-before fade-after"
                    src="${img}"></div>
            <div class="db--viewTime JiEun">Marked ${dateString}</div>
            <div class="doulist-content">
                <div class="doulist-title"><a class="cute" target="_blank" rel="external nofollow"
                        href="${data.link || ''}">${data.name || ''}</a></div>
                <div class="rating"><span class="allstardark"><span class="allstarlight" style="width: ${Number(data.score || 0) * 10}%;"></span></span><span
                        class="rating_nums">${data.score || ''}</span></div>
                <div class="abstract">${data.favesRemark != null && data.favesRemark != '' ? data.favesRemark : (data.cardSubtitle || '')}</div>
            </div>
        </div>`
        e.appendChild(r);
    }

    // 直接加载所有未加载的 <douban>，不依赖 IntersectionObserver(0 尺寸元素不会触发)
    function loadDouban() {
        document.querySelectorAll("douban").forEach(function (e) {
            var src = e.getAttribute("src");
            if (src != null && src != '' && e.getAttribute('data-douban-loaded') !== 'true') {
                getDoubanDetail(src, e);
            }
        });
    }

    function init() {
        loadDouban();
        // 监听后续插入的 <douban> 元素(客户端无刷新跳转/懒加载/水合等)
        var mo = new MutationObserver(loadDouban);
        mo.observe(document.documentElement, { childList: true, subtree: true });
        // 兜底：稍后再扫一次
        setTimeout(loadDouban, 300);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }

    document.addEventListener("pjax:success", init);

})();
