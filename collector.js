export default {
  async fetch(request, env) {
    await collect(env);
    return new Response("OK");
  },

  async scheduled(event, env, ctx) {
    await collect(env);
  },
};

async function collect(env) {
  const remoRes = await fetch("https://api.nature.global/1/devices", {
    headers: {
      Authorization: `Bearer ${env.REMO_ACCESS_TOKEN}`,
    },
  });

  const data = await remoRes.json();
  const events = data[0].newest_events;

  const now = Math.floor(Date.now() / 1000);

  const payload = [{
    metrics: [
      { name: "nature_remo.temperature", type: "gauge", value: Number(events.te.val), timestamp: now },
      { name: "nature_remo.humidity", type: "gauge", value: Number(events.hu.val), timestamp: now },
      { name: "nature_remo.light", type: "gauge", value: Number(events.il.val), timestamp: now }
    ]
  }];

  await fetch("https://metric-api.newrelic.com/metric/v1", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Key": env.NEW_RELIC_LICENSE_KEY,
    },
    body: JSON.stringify(payload),
  });
}
