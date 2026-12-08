(() => {
  const page = location.pathname.split('/').pop();
  const selectors = {
    'cps-control.html': 'article.cps-panel[id]',
    'cps-security.html': 'article.cps-panel[id]',
    'cps-verification.html': 'article.cps-panel[id]',
    'cps-reliability.html': 'article.cps-panel[id]',
    'automotive.html': 'section.cps-panel[id^="topic-"]',
    'hpc.html': 'section.cps-panel:is(#optimization,#scheduling,#adas,#thermal,#pyschedcl)',
    'hpc-resources.html': 'section.cps-panel[id]',
    'grid-privacy.html': 'section.cps-panel',
    'grid-hvac.html': 'section.cps-panel',
    'wncs.html': 'section.cps-panel',
    'wncs-hardware.html': 'section.cps-panel',
    'wncs-software.html': 'section.cps-panel'
  };
  if (!selectors[page]) return;
  const skip = new Set(['Overview', 'Research overview', 'Software Tool', 'Hardware Testbed']);
  const only = {
    'grid-privacy.html': ['Read More','Privacy Preserving Smart meter Streaming','Verifiable Protocol Design','Machine Learning techniques for protocol robustness','Privacy preserved stable Real-Time Pricing (RTP)','Attack vector synthesis for Smart-Grid','Laboratory Hardware Setup'],
    'grid-hvac.html': ['Inputs','Outputs','Software Dependency','Tool FLow'],
    'wncs-hardware.html': ['Plant Node','Control and Intermediate Nodes','Global Clock Node','Communication Network'],
    'wncs-software.html': ['Configuration and Firmware Generation','Data Analysis'],
    'wncs.html': ['Designing Distributed Scheduling Techniques for Multi-hop Control Networks','Adaptive Feedback Strategies for WNCSs with Large Delay Variations']
  };
  document.querySelectorAll('.cps-content > ' + selectors[page]).forEach(panel => {
    if (panel.querySelector(':scope > details.hiprc-topic')) return;
    const heading = panel.querySelector(':scope > h2, :scope > h3');
    if (!heading || panel.firstElementChild !== heading) return;
    const title = heading.textContent.trim();
    if (skip.has(title) || (only[page] && !only[page].includes(title))) return;
    const details = document.createElement('details');
    details.className = 'hiprc-topic';
    const summary = document.createElement('summary');
    const body = document.createElement('div');
    body.className = 'hiprc-topic-body';
    summary.append(heading);
    while (panel.firstChild) body.append(panel.firstChild);
    details.append(summary, body);
    panel.append(details);
    panel.classList.add('hiprc-topic-panel');
  });
  function revealHash() {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    const panel = target.closest('.hiprc-topic-panel');
    if (!panel) return;
    const details = panel.querySelector(':scope > details');
    if (details) { details.open = true; requestAnimationFrame(() => target.scrollIntoView()); }
  }
  revealHash();
  window.addEventListener('hashchange', revealHash);
})();
