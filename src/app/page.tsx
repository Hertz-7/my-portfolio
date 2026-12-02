import { CustodyLine } from "@/components/custody/CustodyLine";

/*
 * Runs as soon as the page's markup has arrived, before the first paint and long
 * before React has hydrated. It picks the layout the engine (custody/engine.ts)
 * is about to pick, using the same test, so the first thing painted is the final
 * layout and not the plain vertical list. Without it the list shows for a moment
 * and then jumps to the horizontal ribbon when the engine starts.
 *
 * The same test as the engine: motion allowed, window at least 340px wide and
 * 700px tall. Without JavaScript this never runs and the visitor keeps the list.
 * If the engine has not started after 6s (a very slow connection), fall back to
 * the plain list so nothing stays hidden.
 */
const PICK_LAYOUT = `(function(){var s=document.querySelector('.cl');if(!s)return;var h=!matchMedia('(prefers-reduced-motion: reduce)').matches&&innerWidth>=340&&innerHeight>=700;s.dataset.layout=h?'h':'v';if(h){s.style.setProperty('--cl-w',document.documentElement.clientWidth+'px');setTimeout(function(){if(s.dataset.engine==='idle')s.dataset.layout='v'},6000)}})()`;

export default function Home() {
  return (
    <main id="main-content">
      <CustodyLine />
      <script dangerouslySetInnerHTML={{ __html: PICK_LAYOUT }} />
    </main>
  );
}
