// Entry: links with #c= open the viewer, otherwise the card maker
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
      app.innerHTML = `<div class="boot"><div class="boot-tree">🥲</div><p>This card link looks incomplete.<br>Ask the sender to copy the link again.</p><p><a href="./">Make a new card</a></p></div>`;
      return;
    }
  }
  const { startEditor } = await import('./editor.js');
  await startEditor(app);
}
window.addEventListener('hashchange', () => location.reload());
boot();
