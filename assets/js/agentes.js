// agentes.js — registra en Umami las visitas que parecen venir de un agente de IA
// o de un navegador automatizado.
//
// Evento: agente_detectado { familia, webdriver, pagina }
//
// Limite importante: esto solo ve a los agentes que EJECUTAN JavaScript (navegadores
// manejados por una IA). Los rastreadores que solo descargan el HTML no pasan por
// aqui; para verlos hace falta un registro de peticiones del servidor.
// Envio defensivo: sin Umami no hace nada.
(function () {
  var ua = navigator.userAgent || '';
  var m = /(GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai|PerplexityBot|Perplexity-User|Google-Extended|GoogleOther|Google-CloudVertexBot|Bytespider|CCBot|Amazonbot|Applebot|meta-externalagent|meta-externalfetcher|cohere-ai|DuckAssistBot|MistralAI-User|YouBot|Diffbot|HeadlessChrome|Playwright|Puppeteer)/i.exec(ua);
  var auto = navigator.webdriver === true;
  if (!m && !auto) return;

  function enviar() {
    try {
      if (window.umami && window.umami.track) {
        window.umami.track('agente_detectado', {
          familia: m ? m[1] : 'automatizado',
          webdriver: auto,
          pagina: location.pathname
        });
      }
    } catch (e) {}
  }
  // Umami se carga con defer; se espera a que la pagina termine de cargar.
  if (document.readyState === 'complete') setTimeout(enviar, 500);
  else window.addEventListener('load', function () { setTimeout(enviar, 500); });
})();
