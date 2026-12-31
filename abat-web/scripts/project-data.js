// Reviewed Audio.Play action IDs from abat-nw-extracted/data.json.
// Both web snapshots mapped these to the puzzle sound and duplicated its
// name in the bank. Patch the decoded copy only for this exact set of actions.
const gameWins = new Set([
  858916171730912, 668114254153734, 575871956175729, 971237620723328,
  210598045658487, 873877832642324, 246625647476878, 623225610455360,
  204685947419464, 523104632383717, 102804534892205, 640720038700963,
  182885673145831, 131222784821292, 353328977208405, 418576715680077,
  257930280144454, 233712967347252, 424192607607227, 455314763015001,
  206210971207762, 991714691757748, 552807251708480, 584055200923397,
  906187613753237, 975749696098741, 983583950540444, 742023084531163,
  525729797115994, 950695222402303, 804238273741652, 528034938659712,
  496039915633694
]);

export function restoreGameAudio(project) {
  const bank = project[7];
  const sound = "звук выигрыша";
  const duplicates = bank.filter(entry => entry[0] === "победа");
  const source = duplicates.find(entry => entry[1][0][2] === 36205);
  if (!source || duplicates.length !== 2 || bank.some(entry => entry[0] === sound)) return false;

  const audio = project[3].findIndex(object => object[0] === "Аудио");
  const actions = [];
  function visit(events) {
    for (const event of events) {
      if (event[0] === 0) {
        for (const action of event[7]) {
          if (action[0] === audio && action[1] === 24 && gameWins.has(action[3])) {
            actions.push(action);
          }
        }
      }
      if (Array.isArray(event[8])) visit(event[8]);
    }
  }
  for (const sheet of project[6]) visit(sheet[1]);
  if (actions.length !== gameWins.size || new Set(actions.map(a => a[3])).size !== gameWins.size
      || actions.some(a => a[6][0][1][0] !== "победа")) return false;
  source[0] = sound;
  for (const action of actions) action[6][0][1][0] = sound;
  return true;
}

function restorePair(route, book) {
  const index = route[5].findIndex(layout => layout[0] === "ПазлСтр12");
  const original = book[5].find(layout => layout[0] === "ПазлСтр12");
  if (index < 0 || !original) return;
  const comparison = structuredClone(original);
  const layer = comparison[9][0];
  const pair = new Set(["Домик", "Домик2"]);
  layer[14] = layer[14].filter(instance => !pair.has(book[3][instance[1]][0]));
  if (JSON.stringify(comparison) === JSON.stringify(route[5][index])) route[5][index] = original;
}

// Construct loads the project once. Restore native fetch immediately, including
// on a failed request. All subsequent requests return the original file bytes.
const originalFetch = window.fetch;
const url = new URL("data.json", location.href);
window.fetch = async (input, init) => {
  const request = new Request(input, init);
  if (request.method !== "GET" || request.url !== url.href) {
    return originalFetch.call(window, request);
  }
  window.fetch = originalFetch;
  const route = document.body.hasAttribute("data-route");
  const response = await fetch(route ? "data-route.json" : request, route ? init : undefined);
  if (!response.ok) return response;
  const data = await response.json();
  restoreGameAudio(data.project);
  if (route) {
    const source = await fetch(request);
    if (source.ok) restorePair(data.project, (await source.json()).project);
  }
  return new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
};
