// スライドの各ページ、コマンド一覧、トップページ、配布資料の一覧の共通処理。
// <head> で読み込み、スライドの情報は本文の .doc-slide から組み立てる。
(function () {
    'use strict';

    const root = document.documentElement;
    const THEME_KEY = 'network_circle_theme'; // index.html と共有する

    // 表示する前にテーマを決める
    // 優先順：利用者が選んだテーマ → ページの初期値（<html data-default-theme>）→ 端末の設定
    let savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { /* 保存できない環境 */ }
    const defaultTheme = root.getAttribute('data-default-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', savedTheme || defaultTheme || (prefersDark ? 'dark' : 'light'));

    // ドキュメント表示が一瞬見えるのを防ぐ
    if (root.hasAttribute('data-slides')) root.classList.add('slide-mode');

    function create(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;
        return el;
    }

    function createButton(className, text, onClick) {
        const btn = create('button', className, text);
        btn.type = 'button';
        btn.addEventListener('click', onClick);
        return btn;
    }

    // 見出しと「閉じる」ボタンの付いたダイアログ。背景を押しても閉じる
    function createDialog(className, title) {
        const dialog = create('dialog', className);
        if (title) {
            const header = create('div', 'dialog-header');
            header.append(create('h2', '', title), createButton('', '閉じる', () => dialog.close()));
            dialog.append(header);
            dialog.setAttribute('aria-label', title);
        }
        dialog.addEventListener('click', e => {
            if (e.target === dialog) dialog.close();
        });
        document.body.append(dialog);
        return dialog;
    }

    function createThemeButton() {
        const btn = createButton('theme-btn', '', toggle);
        function update() {
            btn.textContent = root.getAttribute('data-theme') === 'dark' ? 'ライト表示' : 'ダーク表示';
        }
        function toggle() {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* 保存できない環境 */ }
            update();
        }
        update();
        return btn;
    }

    function setup() {
        const header = document.querySelector('.viewer-header');
        const tools = create('div', 'viewer-tools');
        const themeBtn = createThemeButton();
        header.append(themeBtn);

        const docSlides = Array.from(document.querySelectorAll('.doc-slide'));
        if (docSlides.length === 0) return;
        header.append(tools);

        const slides = docSlides.map(el => ({
            el: el,
            src: el.querySelector('img').getAttribute('src'),
            title: el.querySelector('.doc-slide-name').textContent
        }));
        const total = slides.length;
        let current = 1;
        const isSlideMode = () => root.classList.contains('slide-mode');

        // ---- スライド表示 ----
        const view = create('main', 'slide-view');
        const stage = create('div', 'slide-stage');
        const image = create('img', 'slide-image');
        stage.append(image);

        const progress = create('div', 'slide-progress');
        const bar = create('div');
        progress.append(bar);

        const controls = create('div', 'slide-controls');
        const prevBtn = createButton('prev-btn', '前へ', () => show(current - 1));
        const nextBtn = createButton('next-btn', '次へ', () => show(current + 1));
        const status = create('p', 'slide-status');
        const count = create('span', 'slide-count');
        const name = create('span', 'slide-name');
        status.setAttribute('aria-live', 'polite');
        status.append(count, name);
        // ドキュメント表示用のフッターと同じリンクを、操作欄にも置く
        const backLink = document.querySelector('.viewer-footer .back-link').cloneNode(true);
        controls.append(backLink, prevBtn, status, nextBtn);
        view.append(stage, progress, controls);
        header.after(view);

        // ---- 目次 ----
        const toc = createDialog('toc-dialog', '目次（' + total + '枚）');
        const tocList = create('ol');
        const tocButtons = slides.map((slide, i) => {
            const btn = createButton('', '', () => {
                toc.close();
                show(i + 1);
                if (!isSlideMode()) slide.el.scrollIntoView();
            });
            const thumb = create('img');
            thumb.loading = 'lazy';
            thumb.alt = '';
            thumb.src = slide.src;
            btn.append(thumb, create('span', 'toc-num', i + 1), create('span', '', slide.title));
            const li = create('li');
            li.append(btn);
            tocList.append(li);
            return btn;
        });
        toc.append(tocList);

        function openToc() {
            if (!isSlideMode()) syncFromScroll();
            toc.showModal();
            tocButtons[current - 1].focus();
            tocButtons[current - 1].scrollIntoView({ block: 'center' });
        }

        // ---- キー操作の説明 ----
        const help = createDialog('help-dialog', 'キー操作');
        help.append(create('p', '', 'スライドを送るキーは、スライド表示のときに使えます。'));
        const helpTable = create('table');
        [
            ['→ ↓ Space PageDown', '次のスライド'],
            ['← ↑ Backspace PageUp', '前のスライド'],
            ['Home / End', '最初 / 最後のスライド'],
            ['D', 'スライド / ドキュメントの切り替え'],
            ['M', '目次を開く'],
            ['F', '全画面の切り替え'],
            ['T', 'ライト / ダークの切り替え'],
            ['Esc', '目次や全画面を閉じる']
        ].forEach(([key, text]) => {
            const row = helpTable.insertRow();
            const th = create('th', '', key);
            th.scope = 'row';
            row.append(th, create('td', '', text));
        });
        help.append(helpTable);

        // ---- 画像の拡大 ----
        const zoom = createDialog('zoom-dialog');
        zoom.setAttribute('aria-label', '画像の拡大表示');
        const zoomImage = create('img');
        zoom.append(zoomImage);
        zoomImage.addEventListener('click', () => zoom.close());
        slides.forEach((slide, i) => {
            slide.el.querySelector('.doc-slide-zoom').addEventListener('click', e => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return; // 新しいタブで開く操作はそのまま
                e.preventDefault();
                zoomImage.src = slide.src;
                zoomImage.alt = (i + 1) + '枚目：' + slide.title;
                zoom.showModal();
            });
        });

        // ---- コマンドのコピー ----
        document.querySelectorAll('.code-box').forEach(box => {
            const code = box.querySelector('code');
            const btn = createButton('copy-btn', 'コピー', async () => {
                try {
                    await navigator.clipboard.writeText(code.textContent);
                    btn.textContent = 'コピーしました';
                } catch (e) {
                    // コピーできない環境では、手でコピーできるように選択する
                    getSelection().selectAllChildren(code);
                    btn.textContent = '選択しました';
                }
                setTimeout(() => { btn.textContent = 'コピー'; }, 2000);
            });
            box.querySelector('.code-header').append(btn);
        });

        // ---- 表示の更新 ----
        function show(n) {
            current = Math.min(Math.max(n, 1), total);
            const slide = slides[current - 1];
            image.src = slide.src;
            image.alt = current + '枚目：' + slide.title;
            count.textContent = current + ' / ' + total;
            name.textContent = slide.title;
            bar.style.width = (current / total * 100) + '%';
            prevBtn.disabled = current === 1;
            nextBtn.disabled = current === total;
            tocButtons.forEach((btn, i) => btn.setAttribute('aria-current', String(i + 1 === current)));
            try { history.replaceState(null, '', '#slide-' + current); } catch (e) { /* 変更できない環境 */ }
            // 前後の画像を先に読み込む
            [current + 1, current - 1].forEach(k => {
                if (slides[k - 1]) new Image().src = slides[k - 1].src;
            });
        }

        // ドキュメント表示で見ている位置から、今のスライドを決める
        function syncFromScroll() {
            const line = window.innerHeight / 3;
            let n = 1;
            slides.forEach((slide, i) => {
                if (slide.el.getBoundingClientRect().top <= line) n = i + 1;
            });
            show(n);
        }

        function setMode(slideMode) {
            if (slideMode === isSlideMode()) return;
            if (slideMode) syncFromScroll();
            root.classList.toggle('slide-mode', slideMode);
            slideBtn.setAttribute('aria-pressed', String(slideMode));
            docBtn.setAttribute('aria-pressed', String(!slideMode));
            if (!slideMode) slides[current - 1].el.scrollIntoView();
        }

        function toggleFullscreen() {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else if (document.fullscreenEnabled) {
                setMode(true);
                root.requestFullscreen().catch(() => {});
            }
        }
        document.addEventListener('fullscreenchange', () => {
            root.classList.toggle('is-fullscreen', Boolean(document.fullscreenElement));
        });

        // ---- ヘッダーのボタン ----
        const modeSwitch = create('div', 'mode-switch');
        const slideBtn = createButton('', 'スライド', () => setMode(true));
        const docBtn = createButton('', 'ドキュメント', () => setMode(false));
        slideBtn.setAttribute('aria-pressed', 'true');
        docBtn.setAttribute('aria-pressed', 'false');
        modeSwitch.append(slideBtn, docBtn);
        tools.append(modeSwitch, createButton('', '目次', openToc));
        if (document.fullscreenEnabled) tools.append(createButton('', '全画面', toggleFullscreen));
        tools.append(createButton('help-btn', 'キー操作', () => help.showModal()));

        // ---- 全画面ではスライドを押すと次へ進む ----
        stage.addEventListener('click', () => {
            if (document.fullscreenElement) show(current + 1);
        });

        // ---- スワイプ ----
        let startX = 0;
        let startY = 0;
        let multiTouch = false;
        stage.addEventListener('touchstart', e => {
            multiTouch = e.touches.length > 1;
            startX = e.changedTouches[0].clientX;
            startY = e.changedTouches[0].clientY;
        }, { passive: true });
        stage.addEventListener('touchend', e => {
            if (multiTouch) return; // 2本指での拡大ではスライドを送らない
            const dx = e.changedTouches[0].clientX - startX;
            const dy = e.changedTouches[0].clientY - startY;
            if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
            show(current + (dx < 0 ? 1 : -1));
        }, { passive: true });

        // ---- キー操作 ----
        const moves = {
            ArrowRight: () => current + 1, ArrowDown: () => current + 1,
            PageDown: () => current + 1, ' ': () => current + 1,
            ArrowLeft: () => current - 1, ArrowUp: () => current - 1,
            PageUp: () => current - 1, Backspace: () => current - 1,
            Home: () => 1, End: () => total
        };
        document.addEventListener('keydown', e => {
            if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
            if (moves[e.key]) {
                // ドキュメント表示では、普通のスクロールを妨げない
                if (!isSlideMode()) return;
                // ボタンやリンクを選んでいるときのスペースは、それを押す操作にする
                if (e.key === ' ' && e.target.closest('button, a')) return;
                e.preventDefault();
                show(moves[e.key]());
                return;
            }
            switch (e.key.toLowerCase()) {
                case 'd': setMode(!isSlideMode()); break;
                case 'm': openToc(); break;
                case 'f': toggleFullscreen(); break;
                case 't': themeBtn.click(); break;
                case '?': help.showModal(); break;
            }
        });

        // ---- 最初の表示 ----
        function numberFromHash() {
            const match = /^#slide-(\d+)$/.exec(location.hash);
            return match ? Number(match[1]) : 1;
        }
        window.addEventListener('hashchange', () => {
            show(numberFromHash());
            if (!isSlideMode()) slides[current - 1].el.scrollIntoView();
        });
        show(numberFromHash());
    }

    document.addEventListener('DOMContentLoaded', setup);
})();
