import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import './styles/tokens.css';
import './styles/base.css';

// Phase 1 placeholder: proves tokens + fonts load. Replaced by the real UI in Phase 3.
document.querySelector('#app').innerHTML = `
  <p class="label" style="padding: var(--gutter)">WMAY/v1 · eval harness</p>
  <h1 style="padding: 0 var(--gutter); font-size: var(--fs-xl); font-weight: 800">Which model<br>are you?</h1>`;
