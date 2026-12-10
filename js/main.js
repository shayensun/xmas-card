// 入口：链接里带 #c= 时进入观看模式，否则进入编辑器
import { decodeCard } from './data.js';

async function boot() {
  const app = document.getElementById('app');
  const m = location.hash.match(/^#c=(.+)$/);
  if (m) {
    try {
      const card = await decodeCard(m[1]);
      const { mountViewer } = await import('./viewer.js');
      app.innerHTML = '';
      await mountViewer(card);
      return;
    } catch (err) {
      console.error(err);
      app.innerHTML = `<div class="boot"><div class="boot-tree">🥲</div><p>这张贺卡的链接好像不完整，<br>请让寄件人重新复制一次链接。</p><p><a href="./">去做一张新的贺卡</a></p></div>`;
      return;
    }
  }
  const { startEditor } = await import('./editor.js');
  await startEditor(app);
}
window.addEventListener('hashchange', () => location.reload());
boot();
