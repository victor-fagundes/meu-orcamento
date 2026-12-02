/** Aplica o tema escolhido no site antes de desenhar a página (usado no layout raiz e no erro geral). */
export const scriptTema = `(function(){var tema="light";try{var t=localStorage.getItem("mo-tema");var escuro=window.matchMedia("(prefers-color-scheme: dark)").matches;if(t==="dark"||(t==="system"&&escuro))tema="dark";}catch(e){}document.documentElement.setAttribute("data-theme",tema);})();`;
