/**
 * Aplica o tema antes de desenhar a página (layout raiz e erro geral).
 * Na área logada o servidor já marcou o tema da conta (`data-tema-conta`, 068): o script só guarda a cópia no navegador.
 * Antes de entrar, usa essa cópia (`mo-tema`), ou Claro se não houver (068, R6).
 */
export const scriptTema = `(function(){var r=document.documentElement;var c=r.getAttribute("data-tema-conta");if(c){try{localStorage.setItem("mo-tema",c);}catch(e){}return;}var tema="light";try{var t=localStorage.getItem("mo-tema");var escuro=window.matchMedia("(prefers-color-scheme: dark)").matches;if(t==="dark"||(t==="system"&&escuro))tema="dark";}catch(e){}r.setAttribute("data-theme",tema);})();`;
