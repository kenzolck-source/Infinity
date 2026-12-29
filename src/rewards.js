(function(global) {
  "use strict";
  // Faceted edges remain legible at HUD size. All instances are ID-free so
  // several receipts and the player's balance can appear on the same screen.
  const medals={
    rewardPoints:`<path fill="#874324" d="M4 12 15 3h13l10 9v17l-11 10H13L2 29V14Z"/>
      <path fill="#f5a52a" d="M4 10 15 2h13l10 9v15L26 36H12L2 26V13Z"/>
      <path fill="#ffeaa0" d="M2 13 14 2h14l8 7-17 8-17 4Z"/>
      <path fill="#fff9db" d="M5 10 14 2h14L12 7 3 18Z"/>
      <path fill="#ffd35c" d="m3 23 17-7 16 10-10 10H12Z"/>
      <path fill="#ae5623" d="m8 13 8-7h10l7 7v10l-8 8H14l-7-7Z"/>
      <path fill="#492134" d="m9 15 8-7h8l7 6v8l-8 7h-9l-6-6Z"/>
      <path fill="#ffe88e" d="m24 9-2 6 8 3-9 3-6 8 2-8-7-3 9-3Z"/>
      <path fill="white" d="m32 1 1.4 5 5.6 1-5.6 1.4-1.4 5-1.3-5L26 7l4.7-1Z"/>`,
    sideStories:`<path fill="#3b174e" stroke="#bb6aff" stroke-width="1.5" d="M3 13 29 3l7 23-25 11Z"/>
      <path fill="#d394ff" d="m3 9 23-8 4 8L7 22Z"/>
      <path fill="#9055ff" d="m2 15 34-7 3 19-33 8Z"/>
      <path fill="#512585" stroke="#efd6ff" stroke-width="1.6" d="m3 14 32-7 1 6q-5 2 1 6l1 7-32 7-1-6q5-3-1-6Z"/>
      <path fill="#a55de4" d="m5 15 28-6-6 5-17 14Z"/>
      <path fill="none" stroke="#e1a8ff" stroke-width="2" stroke-dasharray="2 2" d="m12 14 3 15m11-18 3 16"/>
      <path fill="#fffae6" d="m19 12 3 5 5 1-4 4-1 6-3-5-6-1 5-4Z"/>
      <path fill="#fff6fd" d="m31 1 1 4 5 1-5 1-1 5-1-5-5-1 5-1Z"/>`,
    upgradeTokens:`<path fill="#092d53" stroke="#67b5fd" stroke-width="2" d="m5 8 15-6 15 6v16L20 38 5 24Z"/>
      <path fill="#56b2ff" d="m20 3 14 6v13L20 36Z"/><path fill="#2374e5" d="M6 9 20 3v32L6 23Z"/>
      <path fill="#8af3ff" d="m6 9 14-6 14 6-14 8Z"/>
      <path stroke="#062e7d" stroke-width="2" fill="white" d="M9 22 20 8l11 14h-7v6h-8v-6Z"/>`,
    active:`<path fill="#d6dce8" d="M13 33v-8l7-6 7 6v8zm7-16-5-3V8l5-3 5 3v6Z"/>
      <path fill="#7f89ac" d="m10 30-8-3v-5l6-4 5 3-3 3Zm-2-14-4-2v-4l4-2 4 2v4Zm22 14 8-3v-5l-6-4-5 3 3 3Zm2-14-4-2v-4l4-2 4 2v4Z"/>`,
    energy:`<path fill="#0e5057" d="m11 38 3-14H4L22 3h11l-6 12h10Z"/>
      <path fill="#30eed9" d="M11 37 17 21H6L21 3h10l-9 13h12Z"/>
      <path fill="#defff6" d="M21 3h10L19 16 6 21Z"/>`,
    tier:`<path fill="none" stroke="#ff607a" stroke-width="5" d="M20 20C4-5-4 45 20 20S36 45 20 20Z"/>`
  };
  const labels={rewardPoints:"獎勵點",sideStories:"支線劇情",upgradeTokens:"強化券",active:"出戰",energy:"能量",tier:"輪迴階級"};
  function emblem(key) {
    if (!medals[key]) return "";
    return `<svg class="prize-icon" viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">${medals[key]}</svg>`;
  }
  function balance(key,value) {
    const count=["rewardPoints","sideStories","upgradeTokens"].includes(key);
    const label=labels[key];
    const amount=typeof value==="number"?value.toLocaleString("en-US"):value;
    return `<span class="prize prize-${key}" title="${label}">${emblem(key)}<small>${label}</small><strong${count?' data-count="'+key+'"':""}>${amount}</strong></span>`;
  }
  function prizeOf(row) {
    const key=["rewardPoints","sideStories","upgradeTokens"].find(k=>row[k]>0);
    return key?emblem(key):"";
  }
  function result(item) {
    const key=["rewardPoints","sideStories","upgradeTokens"].find(k=>String(item).includes(labels[k]));
    return key?emblem(key):"";
  }
  global.MainGodRewards={balance,emblem,prizeOf,result};
})(typeof window==="undefined"?globalThis:window);
