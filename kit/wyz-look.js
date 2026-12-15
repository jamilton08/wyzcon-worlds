/* =====================================================================================
   WYZCON LOOK  v1.0  (goes in every world, before the lesson kit)
   The 3D look for a world's own pages: the start screen, its cards and buttons, the
   save and resume cards, the end screen and the panels. Cards sit on the page with soft
   shadows, solid buttons are keys with an edge that press down, and inputs are sunk in.

   One piece, one job: it changes only corners, shadows and motion, never sizes, borders
   or spacing, so a world's layout stays exactly as its author made it.
   Card and button selectors start with `html`, so they win over a world's own `.card` or
   `.btn` whatever order the styles load in, while a world's more specific rules
   (`.card.problems`, `.btn.ghost.small`) still win over them. Fields use :where(), so a
   world's own field styles and focus rings always win.

   A world that wants its old flat look sets window.WYZ_LOOK = 'flat' in a script that
   runs before this block. (Never write a closing script tag in a kit's comments: the kit
   is inlined in a script element, and that tag would end it.)
   Edit kit/wyz-look.js, then run `npm run kits` to copy it into every world.
   ===================================================================================== */
(function () {
  var LOOK = '1.0';
  if (window.WYZ_LOOK === 'flat' || document.getElementById('wyz-look-css')) return;

  var LIFT = '0 1px 2px rgba(15,12,60,.07),0 12px 28px -12px rgba(30,27,75,.24),0 32px 64px -32px rgba(30,27,75,.32)';
  var KEY = 'inset 0 1px 0 rgba(255,255,255,.22),0 4px 0 rgba(15,12,60,.42),0 10px 20px -10px rgba(15,12,60,.5)';
  var KEY_UP = 'inset 0 1px 0 rgba(255,255,255,.22),0 5px 0 rgba(15,12,60,.42),0 14px 24px -10px rgba(15,12,60,.5)';
  var KEY_DOWN = 'inset 0 1px 0 rgba(255,255,255,.18),0 1px 0 rgba(15,12,60,.42),0 4px 8px -6px rgba(15,12,60,.5)';
  var GHOST = '0 3px 0 rgba(15,12,60,.14),0 8px 16px -12px rgba(15,12,60,.4)';
  var SUNK = 'inset 0 2px 4px rgba(15,12,60,.08)';

  var CSS = ''
    /* cards on the page: the world's own and the kit's (resume, save, team, result) */
    + 'html .card,html .wyz-card{border-radius:16px;box-shadow:' + LIFT + '}'
    + 'html .wyz-resume-local{border-radius:12px;background:#fff;box-shadow:0 2px 0 rgba(15,12,60,.06),0 10px 20px -14px rgba(15,12,60,.35)}'
    /* buttons are keys */
    + 'html .btn,html .wyz-btn{border-radius:10px;transition:transform .12s ease-out,box-shadow .12s ease-out,filter .15s}'
    + 'html .btn:not(.ghost):not(.link),html .wyz-btn:not(.wyz-alt){box-shadow:' + KEY + '}'
    + 'html .btn.ghost,html .wyz-btn.wyz-alt{box-shadow:' + GHOST + '}'
    + 'html .btn:not(:disabled):hover,html .wyz-btn:not(:disabled):hover{transform:translateY(-1px)}'
    + 'html .btn:not(.ghost):not(.link):not(:disabled):hover,html .wyz-btn:not(.wyz-alt):not(:disabled):hover{box-shadow:' + KEY_UP + '}'
    + 'html .btn:not(:disabled):active,html .wyz-btn:not(:disabled):active{transform:translateY(3px)}'
    + 'html .btn:not(.ghost):not(.link):not(:disabled):active,html .wyz-btn:not(.wyz-alt):not(:disabled):active{box-shadow:' + KEY_DOWN + '}'
    + 'html .btn.ghost:not(:disabled):active,html .wyz-btn.wyz-alt:not(:disabled):active{box-shadow:0 0 0 rgba(15,12,60,0)}'
    /* fields are sunk into the page. :where() keeps these weak, so a world's own focus ring and
       field styles still win */
    + ':where(html) :where(input[type=text],input[type=search],input[type=number],input:not([type]),textarea,select){border-radius:10px;box-shadow:' + SUNK + '}'
    + 'html input[type=file]::file-selector-button{font:inherit;padding:6px 12px;margin-right:10px;border:1px solid rgba(15,12,60,.18);border-radius:8px;background:#fff;cursor:pointer;box-shadow:' + GHOST + '}'
    /* keys in the rules look like keys */
    + 'html kbd{border-radius:6px;box-shadow:0 2px 0 rgba(15,12,60,.16)}'
    /* the world kit: the panel over the map, its cards and the character picker */
    + 'html .hw-panel{box-shadow:' + LIFT + '}'
    + 'html .hw-dialog,html .hw-prompt{box-shadow:0 14px 30px -14px rgba(15,12,60,.55)}'
    + '@media (prefers-reduced-motion:reduce){html .btn,html .wyz-btn{transition:none}html .btn:hover,html .btn:active,html .wyz-btn:hover,html .wyz-btn:active{transform:none}}';

  function add() {
    var s = document.createElement('style');
    s.id = 'wyz-look-css';
    s.setAttribute('data-version', LOOK);
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  add();
})();
